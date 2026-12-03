
const db = require("../config/db");

// CREATE EXCHANGE REQUEST AND START CHAT
const createExchangeRequest = async (req, res) => {
    let connection;

    try {
        const {
            requested_book_id,
            offered_book_id,
            offered_cash
        } = req.body;

        const user_id = req.user.user_id;

        if (!requested_book_id || !offered_book_id) {
            return res.status(400).json({
                message: "Both book IDs are required"
            });
        }

        if (Number(requested_book_id) === Number(offered_book_id)) {
            return res.status(400).json({
                message: "You cannot exchange a book with itself"
            });
        }

        // Check requested book
        const [requestedBooks] = await db.query(
            "SELECT * FROM books WHERE book_id = ?",
            [requested_book_id]
        );

        if (requestedBooks.length === 0) {
            return res.status(404).json({
                message: "Requested book not found"
            });
        }

        const requestedBook = requestedBooks[0];

        if (
            requestedBook.status !== "Available" ||
            !["Exchange", "Both"].includes(requestedBook.listing_type)
        ) {
            return res.status(400).json({
                message: "Requested book is not available for exchange"
            });
        }

        if (Number(requestedBook.seller_id) === Number(user_id)) {
            return res.status(400).json({
                message: "You cannot request your own book"
            });
        }

        // Check offered book belongs to logged-in user
        const [offeredBooks] = await db.query(
            `SELECT * FROM books
             WHERE book_id = ? AND seller_id = ?`,
            [offered_book_id, user_id]
        );

        if (offeredBooks.length === 0) {
            return res.status(403).json({
                message: "You can only offer your own book"
            });
        }

        const offeredBook = offeredBooks[0];

        if (
            offeredBook.status !== "Available" ||
            !["Exchange", "Both"].includes(offeredBook.listing_type)
        ) {
            return res.status(400).json({
                message: "Your book is not available for exchange"
            });
        }

        // Start transaction
        connection = await db.getConnection();
        await connection.beginTransaction();

        // 1. Create exchange request
        const [exchangeResult] = await connection.query(
            `INSERT INTO exchange_requests
             (requested_book_id, offered_book_id, offered_cash)
             VALUES (?, ?, ?)`,
            [
                requested_book_id,
                offered_book_id,
                offered_cash ?? 0
            ]
        );

        const requestId = exchangeResult.insertId;

        // 2. Create conversation
        const receiverId = requestedBook.seller_id;

        const [conversationResult] = await connection.query(
            `INSERT INTO conversations
             (exchange_request_id, user_one_id, user_two_id)
             VALUES (?, ?, ?)`,
            [requestId, user_id, receiverId]
        );

        const conversationId = conversationResult.insertId;

        // 3. Send automatic first message
        const firstMessage =
            `Hi! I would like to exchange my "${offeredBook.title}" ` +
            `for your "${requestedBook.title}". Can we discuss?`;

        await connection.query(
            `INSERT INTO messages
             (conversation_id, sender_id, message)
             VALUES (?, ?, ?)`,
            [conversationId, user_id, firstMessage]
        );

        // Commit transaction
        await connection.commit();

        return res.status(201).json({
            message: "Exchange request created and chat started!",
            request_id: requestId,
            conversation_id: conversationId
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Create exchange request error:", error);

        return res.status(500).json({
            message: "Unable to create exchange request"
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// GET INCOMING EXCHANGE REQUESTS
const getIncomingRequests = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [requests] = await db.query(
            `SELECT
                er.request_id,
                er.offered_cash,
                er.status,
                er.created_at,
                requested.title AS requested_book,
                offered.title AS offered_book,
                sender.name AS sender_name
             FROM exchange_requests er
             JOIN books requested
                ON er.requested_book_id = requested.book_id
             JOIN books offered
                ON er.offered_book_id = offered.book_id
             JOIN users sender
                ON offered.seller_id = sender.user_id
             WHERE requested.seller_id = ?
             ORDER BY er.created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            message: "Incoming requests fetched successfully!",
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get incoming requests error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// GET OUTGOING EXCHANGE REQUESTS
const getOutgoingRequests = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [requests] = await db.query(
            `SELECT
                er.request_id,
                er.offered_cash,
                er.status,
                er.created_at,
                requested.title AS requested_book,
                offered.title AS offered_book,
                receiver.name AS receiver_name
             FROM exchange_requests er
             JOIN books requested
                ON er.requested_book_id = requested.book_id
             JOIN books offered
                ON er.offered_book_id = offered.book_id
             JOIN users receiver
                ON requested.seller_id = receiver.user_id
             WHERE offered.seller_id = ?
             ORDER BY er.created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            message: "Outgoing requests fetched successfully!",
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get outgoing requests error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// ACCEPT EXCHANGE REQUEST
const acceptExchangeRequest = async (req, res) => {
    try {
        const requestId = req.params.id;
        const userId = req.user.user_id;

        const [requests] = await db.query(
            `SELECT
                er.request_id,
                er.status,
                requested.seller_id
             FROM exchange_requests er
             JOIN books requested
                ON er.requested_book_id = requested.book_id
             WHERE er.request_id = ?`,
            [requestId]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                message: "Exchange request not found"
            });
        }

        const request = requests[0];

        if (Number(request.seller_id) !== Number(userId)) {
            return res.status(403).json({
                message: "You are not authorized to accept this request"
            });
        }

        if (request.status !== "Pending") {
            return res.status(400).json({
                message: "This request is no longer pending"
            });
        }

        await db.query(
            `UPDATE exchange_requests
             SET status = 'Accepted'
             WHERE request_id = ?`,
            [requestId]
        );

        return res.status(200).json({
            message: "Exchange request accepted successfully!"
        });

    } catch (error) {
        console.error("Accept exchange request error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// REJECT EXCHANGE REQUEST
const rejectExchangeRequest = async (req, res) => {
    try {
        const requestId = req.params.id;
        const userId = req.user.user_id;

        const [requests] = await db.query(
            `SELECT
                er.request_id,
                er.status,
                requested.seller_id
             FROM exchange_requests er
             JOIN books requested
                ON er.requested_book_id = requested.book_id
             WHERE er.request_id = ?`,
            [requestId]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                message: "Exchange request not found"
            });
        }

        const request = requests[0];

        if (Number(request.seller_id) !== Number(userId)) {
            return res.status(403).json({
                message: "You are not authorized to reject this request"
            });
        }

        if (request.status !== "Pending") {
            return res.status(400).json({
                message: "This request is no longer pending"
            });
        }

        await db.query(
            `UPDATE exchange_requests
             SET status = 'Rejected'
             WHERE request_id = ?`,
            [requestId]
        );

        return res.status(200).json({
            message: "Exchange request rejected successfully!"
        });

    } catch (error) {
        console.error("Reject exchange request error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// EXPORT CONTROLLERS
module.exports = {
    createExchangeRequest,
    getIncomingRequests,
    getOutgoingRequests,
    acceptExchangeRequest,
    rejectExchangeRequest
};

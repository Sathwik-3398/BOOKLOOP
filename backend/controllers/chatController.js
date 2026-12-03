
const db = require("../config/db");

// GET USER INBOX
const getInbox = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [conversations] = await db.query(
            `SELECT
                c.conversation_id,
                c.exchange_request_id,
                c.created_at,
                other.user_id AS other_user_id,
                other.name AS other_user_name,
                requested.title AS requested_book,
                offered.title AS offered_book,
                latest.message AS last_message,
                latest.created_at AS last_message_time,
                (
                    SELECT COUNT(*)
                    FROM messages unread
                    WHERE unread.conversation_id = c.conversation_id
                    AND unread.sender_id != ?
                    AND unread.is_read = FALSE
                ) AS unread_count
             FROM conversations c

             JOIN users other
                ON other.user_id = CASE
                    WHEN c.user_one_id = ? THEN c.user_two_id
                    ELSE c.user_one_id
                END

             JOIN exchange_requests er
                ON er.request_id = c.exchange_request_id

             JOIN books requested
                ON requested.book_id = er.requested_book_id

             JOIN books offered
                ON offered.book_id = er.offered_book_id

             LEFT JOIN messages latest
                ON latest.message_id = (
                    SELECT MAX(m.message_id)
                    FROM messages m
                    WHERE m.conversation_id = c.conversation_id
                )

             WHERE c.user_one_id = ? OR c.user_two_id = ?

             ORDER BY COALESCE(latest.created_at, c.created_at) DESC`,
            [userId, userId, userId, userId]
        );

        return res.status(200).json({
            message: "Inbox fetched successfully",
            conversations
        });

    } catch (error) {
        console.error("Get inbox error:", error);

        return res.status(500).json({
            message: "Unable to fetch inbox"
        });
    }
};


// GET CHAT MESSAGES
const getMessages = async (req, res) => {
    try {
        const conversationId = req.params.id;
        const userId = req.user.user_id;

        const [conversations] = await db.query(
            `SELECT * FROM conversations
             WHERE conversation_id = ?
             AND (user_one_id = ? OR user_two_id = ?)`,
            [conversationId, userId, userId]
        );

        if (conversations.length === 0) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        const [messages] = await db.query(
            `SELECT
                m.message_id,
                m.sender_id,
                m.message,
                m.is_read,
                m.created_at,
                u.name AS sender_name
             FROM messages m
             JOIN users u ON u.user_id = m.sender_id
             WHERE m.conversation_id = ?
             ORDER BY m.created_at ASC, m.message_id ASC`,
            [conversationId]
        );

        // Mark messages from the other user as read
        await db.query(
            `UPDATE messages
             SET is_read = TRUE
             WHERE conversation_id = ?
             AND sender_id != ?`,
            [conversationId, userId]
        );

        return res.status(200).json({
            message: "Messages fetched successfully",
            messages
        });

    } catch (error) {
        console.error("Get messages error:", error);

        return res.status(500).json({
            message: "Unable to fetch messages"
        });
    }
};


// SEND MESSAGE
const sendMessage = async (req, res) => {
    try {
        const conversationId = req.params.id;
        const userId = req.user.user_id;
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({
                message: "Message cannot be empty"
            });
        }

        const [conversations] = await db.query(
            `SELECT conversation_id
             FROM conversations
             WHERE conversation_id = ?
             AND (user_one_id = ? OR user_two_id = ?)`,
            [conversationId, userId, userId]
        );

        if (conversations.length === 0) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        const [result] = await db.query(
            `INSERT INTO messages
             (conversation_id, sender_id, message)
             VALUES (?, ?, ?)`,
            [conversationId, userId, message.trim()]
        );

        return res.status(201).json({
            message: "Message sent successfully",
            message_id: result.insertId
        });

    } catch (error) {
        console.error("Send message error:", error);

        return res.status(500).json({
            message: "Unable to send message"
        });
    }
};


module.exports = {
    getInbox,
    getMessages,
    sendMessage
};

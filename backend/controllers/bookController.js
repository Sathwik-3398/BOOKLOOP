
const db = require("../config/db");

// ADD A NEW BOOK
const addBook = async (req, res) => {
    try {
        const {
            title,
            author,
            category,
            description,
            original_price,
            selling_price,
            condition_type,
            listing_type
        } = req.body;

        if (!title || !listing_type) {
            return res.status(400).json({
                message: "Title and listing type are required"
            });
        }

        const seller_id = req.user.user_id;

        const [result] = await db.query(
            `INSERT INTO books
            (seller_id, title, author, category, description,
             original_price, selling_price, condition_type, listing_type)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                seller_id,
                title,
                author || null,
                category || null,
                description || null,
                original_price || null,
                selling_price || null,
                condition_type || null,
                listing_type
            ]
        );

        res.status(201).json({
            message: "Book added successfully!",
            book_id: result.insertId
        });

    } catch (error) {
        console.error("Add book error:", error);
        res.status(500).json({
            message: "Server error"
        });
    }
};


// GET ALL AVAILABLE BOOKS
const getAllBooks = async (req, res) => {
    try {
        const [books] = await db.query(
            `SELECT * FROM books
             WHERE status = 'Available'
             ORDER BY created_at DESC`
        );

        res.status(200).json({
            message: "Books fetched successfully!",
            count: books.length,
            books
        });

    } catch (error) {
        console.error("Get books error:", error);
        res.status(500).json({
            message: "Server error"
        });
    }
};


 // GET BOOK BY ID
const getBookById = async (req, res) => {
    try {
        const { id } = req.params;

        const [books] = await db.query(
            "SELECT * FROM books WHERE book_id = ?",
            [id]
        );

        if (books.length === 0) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.status(200).json({
            message: "Book fetched successfully!",
            book: books[0]
        });

    } catch (error) {
        console.error("Get book by ID error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


 // UPDATE BOOK
const updateBook = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            author,
            category,
            description,
            original_price,
            selling_price,
            condition_type,
            listing_type
        } = req.body;

        const seller_id = req.user.user_id;

        // Check whether the book belongs to this user
        const [books] = await db.query(
            "SELECT * FROM books WHERE book_id = ? AND seller_id = ?",
            [id, seller_id]
        );

        if (books.length === 0) {
            return res.status(404).json({
                message: "Book not found or you are not its owner"
            });
        }

        // Update book details
        await db.query(
            `UPDATE books SET
                title = ?,
                author = ?,
                category = ?,
                description = ?,
                original_price = ?,
                selling_price = ?,
                condition_type = ?,
                listing_type = ?
             WHERE book_id = ? AND seller_id = ?`,
            [
                title ?? books[0].title,
                author ?? books[0].author,
                category ?? books[0].category,
                description ?? books[0].description,
                original_price ?? books[0].original_price,
                selling_price ?? books[0].selling_price,
                condition_type ?? books[0].condition_type,
                listing_type ?? books[0].listing_type,
                id,
                seller_id
            ]
        );

        res.status(200).json({
            message: "Book updated successfully!"
        });

    } catch (error) {
        console.error("Update book error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

// DELETE BOOK
const deleteBook = async (req, res) => {
    try {
        const { id } = req.params;
        const seller_id = req.user.user_id;

        const [result] = await db.query(
            "DELETE FROM books WHERE book_id = ? AND seller_id = ?",
            [id, seller_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Book not found or you are not its owner"
            });
        }

        res.status(200).json({
            message: "Book deleted successfully!"
        });

    } catch (error) {
        console.error("Delete book error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};



module.exports = { addBook, getAllBooks , getBookById , updateBook , deleteBook };

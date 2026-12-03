const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");

const app = express();
const authRoutes = require("./routes/authRoutes");
const verifyToken = require("./middleware/authMiddleware");
const userRoutes = require("./routes/userRoutes");
const bookRoutes = require("./routes/bookRoutes");
const exchangeRoutes = require("./routes/exchangeRoutes");
const chatRoutes = require("./routes/chatRoutes");

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/exchanges", exchangeRoutes);
app.use("/api/chats", chatRoutes);
// Home route
app.get("/", (req, res) => {
    res.send("Welcome to BookLoop API!");
});

// MySQL connection test
app.get("/test-db", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT DATABASE() AS database_name"
        );

        res.json({
            message: "MySQL connected successfully!",
            database: rows[0].database_name
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database connection failed",
            error: error.message
        });
    }
});

// Protected route
app.get("/api/auth/profile", verifyToken, (req, res) => {
    res.status(200).json({
        message: "Access granted!",
        user: req.user
    });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`BookLoop server running on port ${PORT}`);
});
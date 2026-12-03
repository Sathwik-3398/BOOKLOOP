
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
    getInbox,
    getMessages,
    sendMessage
} = require("../controllers/chatController");

// Get logged-in user's inbox
router.get("/inbox", verifyToken, getInbox);

// Get messages in a conversation
router.get("/:id/messages", verifyToken, getMessages);

// Send a message
router.post("/:id/messages", verifyToken, sendMessage);

module.exports = router;

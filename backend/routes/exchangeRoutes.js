const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
    createExchangeRequest,
    getIncomingRequests,
    getOutgoingRequests,
    acceptExchangeRequest,
    rejectExchangeRequest   
} = require("../controllers/exchangeController");

// Create exchange request (Protected)
router.post("/", verifyToken, createExchangeRequest);
// Get incoming exchange requests (Protected)
router.get("/incoming", verifyToken, getIncomingRequests);
// Get outgoing exchange requests (Protected)
router.get("/outgoing", verifyToken, getOutgoingRequests);
// Accept exchange request (Protected)
router.put("/:id/accept", verifyToken, acceptExchangeRequest);
// Reject exchange request (Protected)
router.put("/:id/reject", verifyToken, rejectExchangeRequest);

module.exports = router;
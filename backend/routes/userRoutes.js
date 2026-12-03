
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
    getUserProfile,
    updateUserProfile,
    getPublicUserProfile
} = require("../controllers/userController");

// Public profile - anyone can view
router.get("/public/:username", getPublicUserProfile);

// Private profile - logged-in user
router.get("/profile", verifyToken, getUserProfile);

// Edit own profile
router.put("/profile", verifyToken, updateUserProfile);

module.exports = router;

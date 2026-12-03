
const db = require("../config/db");

// GET MY PROFILE
const getUserProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [users] = await db.query(
            `SELECT
                user_id, name, username, email, phone,
                bio, city, state, country, website,
                profile_image, cover_image,
                show_phone, show_email, created_at
             FROM users
             WHERE user_id = ?`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({ user: users[0] });

    } catch (error) {
        console.error("Get profile error:", error);
        res.status(500).json({ message: "Server error" });
    }
};


// UPDATE MY PROFILE
const updateUserProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const {
            name,
            username,
            email,
            phone,
            bio,
            city,
            state,
            country,
            website,
            show_phone,
            show_email
        } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Name is required"
            });
        }

        if (!email || !email.trim()) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const cleanUsername = username
            ? username.trim().toLowerCase()
            : null;

        if (cleanUsername && !/^[a-z0-9_]{3,30}$/.test(cleanUsername)) {
            return res.status(400).json({
                message: "Username must be 3-30 characters using letters, numbers or underscores"
            });
        }

        const [existing] = await db.query(
            `SELECT user_id FROM users
             WHERE (email = ? OR username = ?)
             AND user_id != ?`,
            [email.trim().toLowerCase(), cleanUsername, userId]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: "Email or username is already in use"
            });
        }

        await db.query(
            `UPDATE users SET
                name = ?,
                username = ?,
                email = ?,
                phone = ?,
                bio = ?,
                city = ?,
                state = ?,
                country = ?,
                website = ?,
                show_phone = ?,
                show_email = ?
             WHERE user_id = ?`,
            [
                name.trim(),
                cleanUsername,
                email.trim().toLowerCase(),
                phone || null,
                bio || null,
                city || null,
                state || null,
                country || "India",
                website || null,
                show_phone ? 1 : 0,
                show_email ? 1 : 0,
                userId
            ]
        );

        const [updatedUsers] = await db.query(
            `SELECT
                user_id, name, username, email, phone,
                bio, city, state, country, website,
                profile_image, cover_image,
                show_phone, show_email, created_at
             FROM users
             WHERE user_id = ?`,
            [userId]
        );

        res.json({
            message: "Profile updated successfully!",
            user: updatedUsers[0]
        });

    } catch (error) {
        console.error("Update profile error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Email or username already exists"
            });
        }

        res.status(500).json({ message: "Server error" });
    }
};


// GET ANOTHER USER'S PUBLIC PROFILE
const getPublicUserProfile = async (req, res) => {
    try {
        const { username } = req.params;

        const [users] = await db.query(
            `SELECT
                user_id, name, username, bio,
                city, state, country, website,
                profile_image, cover_image,
                created_at,
                CASE WHEN show_phone = 1 THEN phone ELSE NULL END AS phone,
                CASE WHEN show_email = 1 THEN email ELSE NULL END AS email
             FROM users
             WHERE username = ?`,
            [username.toLowerCase()]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User profile not found"
            });
        }

        const profile = users[0];

        const [books] = await db.query(
            `SELECT
                book_id, title, author, category,
                description, original_price, selling_price,
                condition_type, listing_type, status, created_at
             FROM books
             WHERE seller_id = ?
             ORDER BY created_at DESC`,
            [profile.user_id]
        );

        res.json({
            user: profile,
            books
        });

    } catch (error) {
        console.error("Public profile error:", error);
        res.status(500).json({ message: "Server error" });
    }
};


module.exports = {
    getUserProfile,
    updateUserProfile,
    getPublicUserProfile
};

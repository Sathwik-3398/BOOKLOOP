
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER USER
const registerUser = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            password,
            username,
            bio,
            city,
            state,
            country,
            website
        } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Check duplicate email
        const [existingUsers] = await db.query(
            "SELECT user_id FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Check username if provided
        const cleanUsername = username
            ? username.trim().toLowerCase()
            : null;

        if (cleanUsername) {
            if (!/^[a-z0-9_]{3,30}$/.test(cleanUsername)) {
                return res.status(400).json({
                    message: "Username must be 3-30 characters and use only letters, numbers or underscores"
                });
            }

            const [existingUsername] = await db.query(
                "SELECT user_id FROM users WHERE username = ?",
                [cleanUsername]
            );

            if (existingUsername.length > 0) {
                return res.status(409).json({
                    message: "Username already taken"
                });
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user and profile together
        const [result] = await db.query(
            `INSERT INTO users
            (name, email, phone, password, username, bio,
             city, state, country, website)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name.trim(),
                cleanEmail,
                phone || null,
                hashedPassword,
                cleanUsername,
                bio || null,
                city || null,
                state || null,
                country || "India",
                website || null
            ]
        );

        // Automatically generate username if user did not provide one
        const userId = result.insertId;

        const finalUsername = cleanUsername ||
            `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 20) || "reader"}_${userId}`;

        if (!cleanUsername) {
            await db.query(
                "UPDATE users SET username = ? WHERE user_id = ?",
                [finalUsername, userId]
            );
        }

        res.status(201).json({
            message: "Account and profile created successfully!",
            user: {
                user_id: userId,
                name: name.trim(),
                username: finalUsername,
                email: cleanEmail,
                phone: phone || null,
                bio: bio || null,
                city: city || null,
                state: state || null,
                country: country || "India",
                website: website || null
            }
        });

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Email or username already exists"
            });
        }

        res.status(500).json({
            message: "Server error"
        });
    }
};


// LOGIN USER
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email.trim().toLowerCase()]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const user = users[0];

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            message: "Login successful!",
            token,
            user: {
                user_id: user.user_id,
                name: user.name,
                username: user.username,
                email: user.email,
                phone: user.phone
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = { registerUser, loginUser };

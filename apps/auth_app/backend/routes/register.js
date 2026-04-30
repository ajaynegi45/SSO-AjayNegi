import express from "express";
import User from "../models/User.js";

const router = express.Router();

/**
 * POST /register — Create a new user account
 * Body: { email, password, name }
 */
router.post("/register", async (req, res) => {
    try {
        const {email, password, name} = req.body;

        if (!email || !password || !name) {
            return res.status(400).json({error: "email, password, and name are required"});
        }

        if (password.length < 8) {
            return res.status(400).json({error: "Password must be at least 8 characters"});
        }

        const existing = await User.findOne({email: email.toLowerCase().trim()});
        if (existing) {
            return res.status(409).json({error: "An account with this email already exists"});
        }

        const user = await User.create({
            email: email.toLowerCase().trim(),
            password,
            name: name.trim(),
        });

        return res.status(201).json({
            message: "User registered successfully",
            user: {id: user._id, email: user.email, name: user.name},
        });
    } catch (err) {
        console.error("[auth_app] /register error:", err);
        return res.status(500).json({error: "Internal server error"});
    }
});

export default router;

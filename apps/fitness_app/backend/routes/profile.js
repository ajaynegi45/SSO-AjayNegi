const express = require("express");
const AppSession = require("../models/AppSession");

const router = express.Router();
const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY || "super-secret-internal-key-123";
const AUTH_BACKEND_URL = process.env.AUTH_BACKEND_URL || "http://auth-backend:4000";

/**
 * PUT /api/profile
 * Called by frontend to update the user's profile
 */
router.put("/api/profile", async (req, res) => {
    try {
        const sessionId = req.cookies?.fitness_session;
        if (!sessionId) {
            return res.status(401).json({error: "unauthorized"});
        }

        const session = await AppSession.findOne({
            sessionId,
            expiresAt: {$gt: new Date()},
        });

        if (!session) {
            return res.status(401).json({error: "unauthorized"});
        }

        const {name} = req.body;
        if (!name) {
            return res.status(400).json({error: "name_required"});
        }

        // 1. Local update
        session.name = name;
        await session.save();

        // 2. Proxied Update to Auth App
        try {
            const authUrl = AUTH_BACKEND_URL.includes('localhost')
                ? AUTH_BACKEND_URL.replace('auth-backend', 'localhost')
                : AUTH_BACKEND_URL;
            const cleanUrl = authUrl.replace(/\/$/, "");

            const response = await fetch(`${cleanUrl}/api/users/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${session.idToken}`
                },
                body: JSON.stringify({name})
            });

            if (!response.ok) {
                console.error("[fitness_app] Failed to update auth_app profile", await response.text());
            }
        } catch (err) {
            console.error("[fitness_app] Fetch error updating auth_app:", err);
        }

        return res.json({message: "Profile updated successfully", user: {name}});

    } catch (err) {
        console.error("[fitness_app] /api/profile error:", err);
        return res.status(500).json({error: "server_error"});
    }
});

/**
 * POST /api/internal/sync-profile
 * Called by Auth App during Synchronous Fan-Out
 */
router.post("/api/internal/sync-profile", async (req, res) => {
    try {
        const apiKey = req.headers["x-internal-api-key"];
        if (apiKey !== INTERNAL_API_KEY) {
            return res.status(403).json({error: "forbidden"});
        }

        const {userId, updates} = req.body;
        if (!userId || !updates) {
            return res.status(400).json({error: "bad_request"});
        }

        const result = await AppSession.updateMany(
            {userId},
            {$set: updates}
        );

        console.log(`[fitness_app] Synced profile for user ${userId}. Modified ${result.modifiedCount} sessions.`);
        return res.json({success: true, modifiedCount: result.modifiedCount});
    } catch (err) {
        console.error("[fitness_app] /api/internal/sync-profile error:", err);
        return res.status(500).json({error: "server_error"});
    }
});

module.exports = router;

import profileService from "../services/profileService.js";

class ProfileController {
    async updateProfile(req, res) {
        try {
            const sessionId = req.cookies?.health_session;
            if (!sessionId) {
                return res.status(401).json({error: "unauthorized"});
            }

            const {name} = req.body;
            const result = await profileService.updateProfile(sessionId, name);

            return res.json({message: "Profile updated successfully", user: result});
        } catch (err) {
            if (err.message === "unauthorized") {
                return res.status(401).json({error: "unauthorized"});
            }
            if (err.message === "name_required") {
                return res.status(400).json({error: "name_required"});
            }
            console.error("[ProfileController] updateProfile error:", err);
            return res.status(500).json({error: "server_error"});
        }
    }

    async syncProfile(req, res) {
        try {
            const apiKey = req.headers["x-internal-api-key"];
            const {userId, updates} = req.body;
            const modifiedCount = await profileService.handleInternalSync(apiKey, userId, updates);

            return res.json({success: true, modifiedCount});
        } catch (err) {
            if (err.message === "forbidden") {
                return res.status(403).json({error: "forbidden"});
            }
            if (err.message === "bad_request") {
                return res.status(400).json({error: "bad_request"});
            }
            console.error("[ProfileController] syncProfile error:", err);
            return res.status(500).json({error: "server_error"});
        }
    }
}

export default new ProfileController();

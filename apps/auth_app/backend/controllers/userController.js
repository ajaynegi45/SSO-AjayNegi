import userService from "../services/userService.js";
import fanOutService from "../services/fanOutService.js";
import {verifyToken} from "../lib/token.js";

class UserController {
    async updateProfile(req, res) {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                return res.status(401).json({error: "unauthorized"});
            }

            const token = authHeader.split(" ")[1];
            const decoded = verifyToken(token);
            const userId = decoded.sub;
            const {name} = req.body;

            if (!name) {
                return res.status(400).json({error: "name_required"});
            }

            // Update in master DB
            const user = await userService.updateProfile(userId, {name});

            // Fan-out to all connected apps
            await fanOutService.synchronizeProfile(userId, {name});

            return res.json({
                message: "Profile updated successfully",
                user: {id: user._id, email: user.email, name: user.name}
            });
        } catch (err) {
            console.error("[UserController] updateProfile error:", err);
            return res.status(500).json({error: "server_error"});
        }
    }

    async getUserInfo(req, res) {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new Error("unauthorized");
        }

        const token = authHeader.split(" ")[1];
        const decoded = verifyToken(token);
        const user = await userService.findById(decoded.sub);

        if (!user) throw new Error("not_found");

        return res.json({
            sub: user._id,
            email: user.email,
            name: user.name,
        });
    }
}

export default new UserController();

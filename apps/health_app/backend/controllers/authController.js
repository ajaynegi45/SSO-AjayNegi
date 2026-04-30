import authService from "../services/authService.js";
import config from "../config/config.js";

class AuthController {
    async login(req, res) {
        try {
            const authorizeUrl = await authService.initiateLogin();
            return res.redirect(authorizeUrl);
        } catch (err) {
            console.error("[AuthController] login error:", err);
            return res.status(500).json({error: "Failed to initiate login"});
        }
    }

    async callback(req, res) {
        try {
            const {code, state, error, error_description} = req.query;
            const frontendUrl = config.frontendUrl;

            if (error) {
                console.error("[AuthController] Auth error:", error, error_description);
                return res.redirect(`${frontendUrl}?error=${error}`);
            }

            if (!code || !state) {
                return res.status(400).json({error: "Missing code or state"});
            }

            const {sessionId} = await authService.handleCallback(code, state);

            res.cookie("health_session", sessionId, {
                httpOnly: true,
                secure: false, // Set to true in production
                sameSite: "lax",
                maxAge: 24 * 60 * 60 * 1000,
                path: "/",
            });

            return res.redirect(`${frontendUrl}/dashboard`);
        } catch (err) {
            console.error("[AuthController] callback error:", err);
            const frontendUrl = config.frontendUrl;
            return res.redirect(`${frontendUrl}?error=authentication_failed`);
        }
    }

    async getSession(req, res) {
        try {
            const sessionId = req.cookies?.health_session;
            const user = await authService.getSession(sessionId);

            if (!user) {
                if (sessionId) res.clearCookie("health_session", {path: "/"});
                return res.status(401).json({authenticated: false});
            }

            return res.json({authenticated: true, user});
        } catch (err) {
            console.error("[AuthController] getSession error:", err);
            return res.status(500).json({error: "Session check failed"});
        }
    }


    async logout(req, res) {
        try {
            const sessionId = req.cookies?.health_session;
            const logoutUrl = await authService.logout(sessionId);
            res.clearCookie("health_session", {path: "/"});
            return res.json({logoutUrl});
        } catch (err) {
            console.error("[AuthController] logout error:", err);
            return res.status(500).json({error: "Logout failed"});
        }
    }

    async frontChannelLogout(req, res) {
        try {
            const {iss, sid} = req.query;
            await authService.handleFrontChannelLogout(iss, sid);
            res.set("Cache-Control", "no-cache, no-store");
            return res.status(200).send("OK");
        } catch (err) {
            console.error("[AuthController] frontChannelLogout error:", err);
            return res.status(200).send("OK");
        }
    }
}

export default new AuthController();

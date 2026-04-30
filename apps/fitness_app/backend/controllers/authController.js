import authService from "../services/authService.js";
import config from "../config/config.js";

class AuthController {
  async login(req, res) {
    const url = await authService.initiateLogin();
    res.redirect(url);
  }

  async callback(req, res) {
    try {
      const { code, state, error, error_description } = req.query;

      if (error) {
        console.error("[Fitness AuthController] Auth error:", error, error_description);
        return res.redirect(`${config.frontendUrl}?error=${error}`);
      }

      if (!code || !state) {
        return res.status(400).json({ error: "Missing code or state" });
      }

      const sessionId = await authService.handleCallback(code, state);
      res.cookie("fitness_session", sessionId, { httpOnly: true, secure: false, sameSite: "lax", path: "/" });
      res.redirect(`${config.frontendUrl}/dashboard`);
    } catch (err) {
      console.error("[Fitness AuthController] callback error:", err);
      return res.redirect(`${config.frontendUrl}?error=authentication_failed`);
    }
  }

  async getSession(req, res) {
    const sessionId = req.cookies.fitness_session;
    const session = await authService.getSession(sessionId);
    if (!session) {
      if (sessionId) res.clearCookie("fitness_session", { path: "/" });
      return res.status(401).json({ authenticated: false });
    }
    res.json({ authenticated: true, user: { id: session.userId, email: session.email, name: session.name } });
  }

  async refresh(req, res) {
    const sessionId = req.cookies.fitness_session;
    const tokens = await authService.refreshSession(sessionId);
    res.json(tokens);
  }

  async logout(req, res) {
    const sessionId = req.cookies.fitness_session;
    const url = await authService.logout(sessionId);
    res.clearCookie("fitness_session");
    res.json({ logoutUrl: url });
  }

  async frontChannelLogout(req, res) {
    try {
      const { iss, sid } = req.query;
      await authService.handleFrontChannelLogout(iss, sid);
      res.clearCookie("fitness_session", { path: "/" });
      res.set("Cache-Control", "no-cache, no-store");
      return res.status(200).send("OK");
    } catch (err) {
      console.error("[Fitness AuthController] frontChannelLogout error:", err);
      return res.status(200).send("OK");
    }
  }
}

export default new AuthController();

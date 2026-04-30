import express from "express";
import {verifyToken} from "../lib/token.js";
import AuthSession from "../models/AuthSession.js";
import Client from "../models/Client.js";
import jwt from "jsonwebtoken";

const router = express.Router();
const ISSUER = process.env.ISSUER_URL || "http://localhost:4000";

router.get("/logout", async (req, res) => {
    try {
        const {id_token_hint, post_logout_redirect_uri, state} = req.query;
        let sid = null;

        if (id_token_hint) {
            try {
                const decoded = verifyToken(id_token_hint);
                sid = decoded.sid;
            } catch (_e) {
                const decoded = jwt.decode(id_token_hint);
                if (decoded) sid = decoded.sid;
            }
        }

        const sessionToDelete = sid || req.cookies?.sso_sid;
        if (sessionToDelete) {
            // If we don't have sid from hint, but found it from cookie, use it for iframes
            if (!sid) sid = sessionToDelete;
            await AuthSession.deleteOne({sid: sessionToDelete});
        }
        res.clearCookie("sso_sid", {path: "/"});

        const clients = await Client.find({frontchannelLogoutUri: {$ne: ""}});
        const iframes = clients.map((c) => {
            const u = new URL(c.frontchannelLogoutUri);
            u.searchParams.set("iss", ISSUER);
            if (sid) u.searchParams.set("sid", sid);
            return `<iframe src="${u}" width="0" height="0" style="display:none;"></iframe>`;
        }).join("\n");

        let redir = "";
        if (post_logout_redirect_uri) {
            const r = new URL(post_logout_redirect_uri);
            if (state) r.searchParams.set("state", state);
            redir = `<script>setTimeout(()=>{location.href="${r}"},2000)</script>`;
        }

        res.setHeader("Content-Type", "text/html");
        res.send(`<!DOCTYPE html><html><head><title>Logging out...</title>
<style>body{font-family:sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#0a0a0a;color:#fff}.s{width:40px;height:40px;border:3px solid rgba(255,255,255,.1);border-top:3px solid #6366f1;border-radius:50%;animation:sp .8s linear infinite;margin:0 auto 16px}@keyframes sp{to{transform:rotate(360deg)}}</style>
</head><body><div style="text-align:center"><div class="s"></div><p>Signing out...</p></div>${iframes}${redir}</body></html>`);
    } catch (err) {
        console.error("[auth_app] /logout error:", err);
        res.status(500).json({error: "server_error"});
    }
});

export default router;

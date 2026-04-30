import {v4 as uuidv4} from "uuid";
import User from "../models/User.js";
import AuthSession from "../models/AuthSession.js";
import AuthorizationCode from "../models/AuthorizationCode.js";
import oidcService from "../services/oidcService.js";
import config from "../config/config.js";

class AuthController {
    async authorize(req, res) {
        const {
            client_id,
            redirect_uri,
            response_type,
            scope,
            state,
            nonce,
            code_challenge,
            code_challenge_method
        } = req.query;

        if (!client_id || !redirect_uri || !response_type || !scope || !state || !nonce || !code_challenge || !code_challenge_method) {
            return res.status(400).json({error: "invalid_request", error_description: "Missing required parameters"});
        }

        const client = await oidcService.validateClient(client_id);
        if (!client || !client.redirectUris.includes(redirect_uri)) {
            return res.status(400).json({
                error: "invalid_client",
                error_description: "Invalid client_id or redirect_uri"
            });
        }

        // ── SSO Session Check ──────────────────────────────────────────────
        const existingSid = req.cookies?.sso_sid;
        console.log(`[auth_app] Authorize Request | Client: ${client_id} | Cookie sso_sid: ${existingSid || "MISSING"}`);

        if (existingSid) {
            try {
                const session = await AuthSession.findOne({sid: existingSid});
                if (session) {
                    console.log(`[auth_app] SSO Session FOUND | User: ${session.userId} | Skipping login page`);
                    const code = uuidv4();
                    await AuthorizationCode.create({
                        code,
                        clientId: client_id,
                        userId: session.userId,
                        redirectUri: redirect_uri,
                        nonce,
                        codeChallenge: code_challenge,
                        sessionId: existingSid,
                        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
                    });

                    const redirectUrl = new URL(redirect_uri);
                    redirectUrl.searchParams.set("code", code);
                    redirectUrl.searchParams.set("state", state);
                    return res.redirect(redirectUrl.toString());
                } else {
                    console.log(`[auth_app] SSO Session NOT FOUND in DB for sid: ${existingSid}`);
                }
            } catch (dbErr) {
                console.error(`[auth_app] SSO Session lookup error:`, dbErr);
            }
        }

        // No valid session — redirect to login page
        console.log(`[auth_app] Redirecting to login page for client: ${client_id}`);
        const query = new URLSearchParams(req.query).toString();
        return res.redirect(`${config.frontendUrl}/login?${query}`);
    }

    async login(req, res) {
        const {email, password} = req.body;
        const oidcParams = req.query;

        // Authenticate user
        const user = await User.findOne({email});
        if (!user || user.password !== password) {
            return res.status(401).json({error: "invalid_credentials"});
        }

        const sid = uuidv4();
        await AuthSession.create({
            sid,
            userId: user._id,
            email: user.email,
            name: user.name,
        });

        const code = uuidv4();
        await AuthorizationCode.create({
            code,
            clientId: oidcParams.client_id,
            userId: user._id,
            redirectUri: oidcParams.redirect_uri,
            nonce: oidcParams.nonce,
            codeChallenge: oidcParams.code_challenge,
            sessionId: sid,
            expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 min
        });

        const redirectUrl = new URL(oidcParams.redirect_uri);
        redirectUrl.searchParams.set("code", code);
        redirectUrl.searchParams.set("state", oidcParams.state);

        // ── Set SSO Session Cookie ─────────────────────────────────────────
        res.cookie("sso_sid", sid, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/",
            // Removed explicit domain: "localhost" to allow host-only binding
        });

        console.log(`[auth_app] Login Successful | User: ${user.email} | sid: ${sid} | Cookie Set`);

        return res.redirect(redirectUrl.toString());
    }

    async logout(req, res) {
        // Implement logout logic
        return res.json({success: true});
    }
}

export default new AuthController();

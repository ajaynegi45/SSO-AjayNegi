import crypto from "crypto";
import AuthorizationCode from "../models/AuthorizationCode.js";
import User from "../models/User.js";
import Client from "../models/Client.js";
import {signAccessToken, signIdToken} from "../lib/token.js";

class TokenService {
    async issueTokensFromCode({code, redirect_uri, client_id, client_secret, code_verifier}) {
        // 1. Validate client
        const client = await Client.findOne({clientId: client_id});
        if (!client || client.clientSecret !== client_secret) {
            throw new Error("invalid_client");
        }

        // 2. Validate auth code
        const authCode = await AuthorizationCode.findOne({code});
        if (!authCode || authCode.used || authCode.expiresAt < new Date()) {
            throw new Error("invalid_grant");
        }
        if (authCode.clientId !== client_id || authCode.redirectUri !== redirect_uri) {
            throw new Error("invalid_grant");
        }

        // 3. Validate PKCE
        const computedChallenge = crypto.createHash("sha256").update(code_verifier).digest("base64url");
        if (computedChallenge !== authCode.codeChallenge) {
            throw new Error("invalid_grant");
        }

        // 4. Mark code as used
        authCode.used = true;
        await authCode.save();

        // 5. Issue tokens
        const user = await User.findById(authCode.userId);
        if (!user) throw new Error("server_error");

        const tokens = await this.generateTokenSet(user, client_id, authCode.sessionId, authCode.nonce);
        return tokens;
    }


    async generateTokenSet(user, clientId, sid, nonce = null) {
        const idToken = signIdToken({
            sub: user._id.toString(),
            aud: clientId,
            nonce,
            sid,
            email: user.email,
            name: user.name,
        });

        const accessToken = signAccessToken({
            sub: user._id.toString(),
            sid,
        });

        return {
            access_token: accessToken,
            token_type: "Bearer",
            expires_in: 3600, // Increased to 1h since refresh tokens are removed
            id_token: idToken,
        };
    }
}

export default new TokenService();

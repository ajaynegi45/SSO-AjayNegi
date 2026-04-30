import {v4 as uuidv4} from "uuid";
import AppSession from "../models/AppSession.js";
import AuthState from "../models/AuthState.js";
import config from "../config/config.js";
import {buildAuthorizeUrl, buildLogoutUrl, exchangeCode, generatePKCE, verifyIdToken,} from "../lib/oidc.js";

class AuthService {
    async initiateLogin() {
        const state = uuidv4();
        const nonce = uuidv4();
        const {codeVerifier, codeChallenge} = generatePKCE();

        await AuthState.create({state, nonce, codeVerifier});

        const authorizeUrl = await buildAuthorizeUrl({state, nonce, codeChallenge});
        return authorizeUrl;
    }

    async handleCallback(code, state) {
        const authState = await AuthState.findOne({state});
        if (!authState) {
            throw new Error("Invalid or expired state");
        }

        const {nonce, codeVerifier} = authState;
        await AuthState.deleteOne({_id: authState._id});

        const tokenResponse = await exchangeCode({code, codeVerifier});
        const decoded = await verifyIdToken(tokenResponse.id_token, nonce);

        const sessionId = uuidv4();
        await AppSession.create({
            sessionId,
            userId: decoded.sub,
            sid: decoded.sid,
            idToken: tokenResponse.id_token,
            email: decoded.email,
            name: decoded.name,
        });

        return {sessionId, userId: decoded.sub};
    }


    async getSession(sessionId) {
        if (!sessionId) return null;

        const session = await AppSession.findOne({
            sessionId,
            expiresAt: {$gt: new Date()},
        });

        if (!session) return null;

        return {
            id: session.userId,
            email: session.email,
            name: session.name,
        };
    }

    async logout(sessionId) {
        let idToken = null;
        if (sessionId) {
            const session = await AppSession.findOne({sessionId});
            if (session) {
                idToken = session.idToken;
                await AppSession.deleteOne({_id: session._id});
            }
        }

        const logoutUrl = await buildLogoutUrl({
            idTokenHint: idToken,
            postLogoutRedirectUri: config.postLogoutRedirectUri,
            state: uuidv4(),
        });

        return logoutUrl;
    }

    async handleFrontChannelLogout(iss, sid) {
        if (iss !== config.issuerUrl) {
            throw new Error("Invalid issuer");
        }

        if (sid) {
            await AppSession.deleteMany({sid});
        }
    }
}

export default new AuthService();

import { v4 as uuidv4 } from "uuid";
import AppSession from "../models/AppSession.js";
import AuthState from "../models/AuthState.js";
import config from "../config/config.js";
import { generatePKCE, buildAuthorizeUrl, exchangeCode, verifyIdToken, buildLogoutUrl } from "../lib/oidc.js";

class AuthService {
  async initiateLogin() {
    const state = uuidv4();
    const nonce = uuidv4();
    const { codeVerifier, codeChallenge } = generatePKCE();
    await AuthState.create({ state, nonce, codeVerifier });
    return buildAuthorizeUrl({ state, nonce, codeChallenge });
  }

  async handleCallback(code, state) {
    const authState = await AuthState.findOne({ state });
    if (!authState) throw new Error("Invalid state");
    const { nonce, codeVerifier } = authState;
    await AuthState.deleteOne({ _id: authState._id });

    const tokenResponse = await exchangeCode({ code, codeVerifier });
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
    return sessionId;
  }


  async getSession(sessionId) {
    return AppSession.findOne({ sessionId });
  }

  async logout(sessionId) {
    const session = await AppSession.findOne({ sessionId });
    const idTokenHint = session?.idToken;
    if (session) await AppSession.deleteOne({ _id: session._id });
    return buildLogoutUrl({ idTokenHint, postLogoutRedirectUri: config.postLogoutRedirectUri });
  }

  async handleFrontChannelLogout(iss, sid) {
    if (iss !== config.issuerUrl) {
      throw new Error("Invalid issuer");
    }

    if (sid) {
      await AppSession.deleteMany({ sid });
    }
  }
}

export default new AuthService();

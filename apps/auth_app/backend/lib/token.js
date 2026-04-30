import jwt from "jsonwebtoken";
import {getKid, getPrivateKey, getPublicKey} from "./keys.js";
import config from "../config/config.js";

const ISSUER = config.issuerUrl;

/**
 * Sign an OIDC ID Token (RS256).
 */
export function signIdToken({sub, aud, nonce, sid, email, name}) {
    const privateKey = getPrivateKey();
    const kid = getKid();

    return jwt.sign(
        {
            sub,
            aud,
            nonce,
            sid,
            email,
            name,
        },
        privateKey,
        {
            algorithm: "RS256",
            issuer: ISSUER,
            expiresIn: "1h", // ID tokens can stay at 1h
            keyid: kid,
        }
    );
}

/**
 * Sign an Access Token (RS256).
 * Expiry: 10 minutes
 */
export function signAccessToken({sub, sid}) {
    const privateKey = getPrivateKey();
    const kid = getKid();

    return jwt.sign(
        {
            sub,
            sid,
            scope: "openid profile email",
        },
        privateKey,
        {
            algorithm: "RS256",
            issuer: ISSUER,
            expiresIn: "1h", // Increased to 1h
            keyid: kid,
        }
    );
}

/**
 * Verify a token using the public key.
 */
export function verifyToken(token) {
    const publicKey = getPublicKey();

    return jwt.verify(token, publicKey, {
        algorithms: ["RS256"],
        issuer: ISSUER,
    });
}

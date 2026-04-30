import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../config/config.js";

let _discoveryDoc = null;
let _discoveryFetchTime = 0;
const DISCOVERY_CACHE_TTL = 10 * 60 * 1000;

let _jwksCache = null;
let _jwksCacheTime = 0;
const JWKS_CACHE_TTL = 5 * 60 * 1000;

export async function getDiscoveryDocument() {
    if (_discoveryDoc && Date.now() - _discoveryFetchTime < DISCOVERY_CACHE_TTL) {
        return _discoveryDoc;
    }
    const issuerBase = config.authBackendUrl;
    const discoveryUrl = `${issuerBase}/.well-known/openid-configuration`;
    const response = await fetch(discoveryUrl);
    if (!response.ok) throw new Error("Failed to fetch discovery");
    _discoveryDoc = await response.json();
    _discoveryFetchTime = Date.now();
    return _discoveryDoc;
}

export function generatePKCE() {
    const codeVerifier = crypto.randomBytes(32).toString("base64url");
    const codeChallenge = crypto.createHash("sha256").update(codeVerifier).digest("base64url");
    return {codeVerifier, codeChallenge};
}

export async function buildAuthorizeUrl({state, nonce, codeChallenge}) {
    const discovery = await getDiscoveryDocument();
    const url = new URL(discovery.authorization_endpoint);
    url.searchParams.set("client_id", config.clientId);
    url.searchParams.set("redirect_uri", config.redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid profile email");
    url.searchParams.set("state", state);
    url.searchParams.set("nonce", nonce);
    url.searchParams.set("code_challenge", codeChallenge);
    url.searchParams.set("code_challenge_method", "S256");
    return url.toString();
}

export async function exchangeCode({code, codeVerifier}) {
    const discovery = await getDiscoveryDocument();
    const tokenEndpoint = rewriteToInternalUrl(discovery.token_endpoint);
    const body = new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: config.redirectUri,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code_verifier: codeVerifier,
    });

    const response = await fetch(tokenEndpoint, {
        method: "POST",
        headers: {"Content-Type": "application/x-www-form-urlencoded"},
        body: body.toString(),
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(`Token exchange failed: ${err.error_description || err.error || response.statusText}`);
    }

    return response.json();
}


export async function verifyIdToken(idToken, expectedNonce) {
    const discovery = await getDiscoveryDocument();
    const header = JSON.parse(Buffer.from(idToken.split(".")[0], "base64url").toString());
    const jwksUrl = rewriteToInternalUrl(discovery.jwks_uri);
    const jwksRes = await fetch(jwksUrl);
    const jwks = await jwksRes.json();
    const key = jwks.keys.find(k => k.kid === header.kid);
    const publicKey = crypto.createPublicKey({key, format: "jwk"}).export({type: "spki", format: "pem"});
    const decoded = jwt.verify(idToken, publicKey, {
        algorithms: ["RS256"],
        issuer: discovery.issuer,
        audience: config.clientId
    });
    if (decoded.nonce !== expectedNonce) throw new Error("Nonce mismatch");
    return decoded;
}

export async function buildLogoutUrl({idTokenHint, postLogoutRedirectUri, state}) {
    const discovery = await getDiscoveryDocument();
    const url = new URL(discovery.end_session_endpoint);
    if (idTokenHint) url.searchParams.set("id_token_hint", idTokenHint);
    if (postLogoutRedirectUri) url.searchParams.set("post_logout_redirect_uri", postLogoutRedirectUri);
    if (state) url.searchParams.set("state", state);
    return url.toString();
}

function rewriteToInternalUrl(url) {
    return url.replace(config.issuerUrl, config.authBackendUrl);
}

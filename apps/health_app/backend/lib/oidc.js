import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../config/config.js";

// ---------------------------------------------------------------------------
// OIDC Discovery cache
// ---------------------------------------------------------------------------
let _discoveryDoc = null;
let _discoveryFetchTime = 0;
const DISCOVERY_CACHE_TTL = 10 * 60 * 1000; // 10 minutes

let _jwksCache = null;
let _jwksCacheTime = 0;
const JWKS_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch and cache the OIDC Discovery document.
 * ALL endpoints are derived from this — no hardcoded paths.
 */
export async function getDiscoveryDocument() {
    if (_discoveryDoc && Date.now() - _discoveryFetchTime < DISCOVERY_CACHE_TTL) {
        return _discoveryDoc;
    }

    // Use internal URL for container-to-container communication
    const issuerBase = config.authBackendUrl;
    const discoveryUrl = `${issuerBase}/.well-known/openid-configuration`;

    console.log(`[oidc] Fetching discovery document from ${discoveryUrl}`);
    const response = await fetch(discoveryUrl);
    if (!response.ok) {
        throw new Error(`Failed to fetch OIDC discovery document: ${response.statusText}`);
    }

    _discoveryDoc = await response.json();
    _discoveryFetchTime = Date.now();

    console.log(`[oidc] Discovery cached — issuer: ${_discoveryDoc.issuer}`);
    return _discoveryDoc;
}

/**
 * Generate PKCE code_verifier and code_challenge (S256).
 */
export function generatePKCE() {
    const codeVerifier = crypto.randomBytes(32).toString("base64url");
    const codeChallenge = crypto
        .createHash("sha256")
        .update(codeVerifier)
        .digest("base64url");
    return {codeVerifier, codeChallenge};
}

/**
 * Build the full OIDC authorization URL.
 */
export async function buildAuthorizeUrl({state, nonce, codeChallenge}) {
    const discovery = await getDiscoveryDocument();

    // Use the browser-facing issuer URL for redirects (not internal Docker URL)
    const browserAuthorizeEndpoint = discovery.authorization_endpoint;
    const url = new URL(browserAuthorizeEndpoint);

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

/**
 * Exchange authorization code for tokens at the token endpoint.
 */
export async function exchangeCode({code, codeVerifier}) {
    const discovery = await getDiscoveryDocument();

    // For server-to-server calls, rewrite the token endpoint to use internal URL
    const tokenEndpoint = rewriteToInternalUrl(discovery.token_endpoint);

    const body = new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: config.redirectUri,
        client_id: config.clientId,
        client_secret: config.clientSecret,  // Confidential client authentication
        code_verifier: codeVerifier,                // PKCE validation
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

/**
 * Fetch JWKS from the auth server (cached).
 */
export async function fetchJwks() {
    if (_jwksCache && Date.now() - _jwksCacheTime < JWKS_CACHE_TTL) {
        return _jwksCache;
    }

    const discovery = await getDiscoveryDocument();
    const jwksUrl = rewriteToInternalUrl(discovery.jwks_uri);

    const response = await fetch(jwksUrl);
    if (!response.ok) throw new Error("Failed to fetch JWKS");

    _jwksCache = await response.json();
    _jwksCacheTime = Date.now();
    return _jwksCache;
}


/**
 * Convert a JWK to a PEM public key for jwt.verify().
 */
function jwkToPem(jwk) {
    const keyObject = crypto.createPublicKey({key: jwk, format: "jwk"});
    return keyObject.export({type: "spki", format: "pem"});
}

/**
 * Verify an ID token: signature via JWKS, then iss, aud, exp, nonce.
 */
export async function verifyIdToken(idToken, expectedNonce) {
    const discovery = await getDiscoveryDocument();
    const clientId = config.clientId;

    // Decode header to find kid
    const header = JSON.parse(
        Buffer.from(idToken.split(".")[0], "base64url").toString()
    );

    // Fetch JWKS and find matching key
    const jwks = await fetchJwks();
    const key = jwks.keys.find((k) => k.kid === header.kid);
    if (!key) throw new Error("No matching key found in JWKS");

    const publicKeyPem = jwkToPem(key);

    // Verify signature and standard claims
    const decoded = jwt.verify(idToken, publicKeyPem, {
        algorithms: ["RS256"],
        issuer: discovery.issuer,
        audience: clientId,
    });

    // Verify nonce
    if (decoded.nonce !== expectedNonce) {
        throw new Error("Nonce mismatch");
    }

    return decoded;
}

/**
 * Build the OIDC end_session (logout) URL.
 */
export async function buildLogoutUrl({idTokenHint, postLogoutRedirectUri, state}) {
    const discovery = await getDiscoveryDocument();

    const logoutUrl = new URL(discovery.end_session_endpoint);
    if (idTokenHint) logoutUrl.searchParams.set("id_token_hint", idTokenHint);
    if (postLogoutRedirectUri) logoutUrl.searchParams.set("post_logout_redirect_uri", postLogoutRedirectUri);
    if (state) logoutUrl.searchParams.set("state", state);

    return logoutUrl.toString();
}

/**
 * Rewrite a public-facing URL to use the internal Docker URL
 * for server-to-server communication.
 */
function rewriteToInternalUrl(publicUrl) {
    const internalBase = config.authBackendUrl;
    if (!internalBase) return publicUrl;

    const issuer = _discoveryDoc?.issuer;
    if (!issuer) return publicUrl;

    return publicUrl.replace(issuer, internalBase);
}

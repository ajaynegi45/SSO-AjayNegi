import crypto from "crypto";
import KeyPair from "../models/KeyPair.js";

let _privateKey = null;
let _publicKey = null;
let _kid = null;
let _jwks = null;

/**
 * Initialize RSA key pair.
 */
export async function initializeKeys() {
    let keyDoc = await KeyPair.findOne({algorithm: "RS256"});

    if (keyDoc) {
        _privateKey = crypto.createPrivateKey(keyDoc.privateKey);
        _publicKey = crypto.createPublicKey(keyDoc.publicKey);
        _kid = keyDoc.kid;
        console.log("[auth_app] RSA key pair loaded from database (kid:", _kid, ")");
    } else {
        const {publicKey, privateKey} = crypto.generateKeyPairSync("rsa", {
            modulusLength: 2048,
            publicKeyEncoding: {type: "spki", format: "pem"},
            privateKeyEncoding: {type: "pkcs8", format: "pem"},
        });

        _kid = crypto.randomUUID();
        _privateKey = crypto.createPrivateKey(privateKey);
        _publicKey = crypto.createPublicKey(publicKey);

        await KeyPair.create({
            kid: _kid,
            publicKey: publicKey,
            privateKey: privateKey,
            algorithm: "RS256",
        });

        console.log("[auth_app] New RSA key pair generated and stored (kid:", _kid, ")");
    }

    _jwks = buildJwks();
}

function buildJwks() {
    const publicKeyJwk = _publicKey.export({format: "jwk"});

    return {
        keys: [
            {
                kty: publicKeyJwk.kty,
                n: publicKeyJwk.n,
                e: publicKeyJwk.e,
                alg: "RS256",
                use: "sig",
                kid: _kid,
            },
        ],
    };
}

export function getPrivateKey() {
    if (!_privateKey) throw new Error("Keys not initialized. Call initializeKeys() first.");
    return _privateKey;
}

export function getPublicKey() {
    if (!_publicKey) throw new Error("Keys not initialized. Call initializeKeys() first.");
    return _publicKey;
}

export function getKid() {
    if (!_kid) throw new Error("Keys not initialized. Call initializeKeys() first.");
    return _kid;
}

export function getJwks() {
    if (!_jwks) throw new Error("Keys not initialized. Call initializeKeys() first.");
    return _jwks;
}

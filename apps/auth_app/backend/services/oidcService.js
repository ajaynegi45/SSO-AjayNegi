import KeyPair from "../models/KeyPair.js";
import Client from "../models/Client.js";
import config from "../config/config.js";

class OIDCService {
    async getDiscovery() {
        const issuer = config.issuerUrl;
        return {
            issuer,
            authorization_endpoint: `${issuer}/authorize`,
            token_endpoint: `${issuer}/token`,
            userinfo_endpoint: `${issuer}/userinfo`,
            jwks_uri: `${issuer}/.well-known/jwks.json`,
            end_session_endpoint: `${issuer}/logout`,
            response_types_supported: ["code"],
            subject_types_supported: ["public"],
            id_token_signing_alg_values_supported: ["RS256"],
            scopes_supported: ["openid", "profile", "email"],
            token_endpoint_auth_methods_supported: ["client_secret_post"],
            grant_types_supported: ["authorization_code"],
            claims_supported: ["sub", "iss", "aud", "exp", "iat", "nonce", "sid", "email", "name"],
        };
    }

    async validateClient(clientId, clientSecret) {
        const client = await Client.findOne({clientId});
        if (!client) return null;
        if (clientSecret && client.clientSecret !== clientSecret) return null;
        return client;
    }

    async getJWKS() {
        const keys = await KeyPair.find({});
        return {
            keys: keys.map(k => ({
                kty: k.kty,
                kid: k.kid,
                use: k.use,
                alg: k.alg,
                n: k.n,
                e: k.e,
            })),
        };
    }
}

export default new OIDCService();

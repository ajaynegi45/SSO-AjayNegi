import path from "path";
import {fileURLToPath} from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({path: path.resolve(__dirname, "../../../.env")});

const port = process.env.PORT || 4000;
const issuerUrl = process.env.ISSUER_URL || `http://localhost:${port}`;

export default {
    port,
    issuerUrl,
    mongodbUri: process.env.MONGO_URI_AUTH || process.env.MONGODB_URI || "mongodb://localhost:27017/sso_auth",
    jwtSecret: process.env.JWT_SECRET || "super-secret-jwt-key",
    sessionSecret: process.env.SESSION_SECRET || "auth-session-secret-123",
    frontendUrl: process.env.AUTH_FRONTEND_URL || "http://localhost:3000",
    internalApiKey: process.env.INTERNAL_API_KEY || "super-secret-internal-key-123",

    corsOrigins: [
        process.env.AUTH_FRONTEND_URL || "http://localhost:3000",
        process.env.HEALTH_FRONTEND_URL || "http://localhost:3001",
        process.env.SOCIAL_FRONTEND_URL || "http://localhost:3002",
        process.env.FITNESS_FRONTEND_URL || "http://localhost:3003",
    ],

    clients: [
        {
            clientId: process.env.HEALTH_CLIENT_ID || "health_app",
            clientSecret: process.env.HEALTH_CLIENT_SECRET || "health-secret",
            redirectUris: [process.env.HEALTH_REDIRECT_URI || "http://localhost:4001/api/auth/callback"],
            postLogoutRedirectUris: [process.env.HEALTH_POST_LOGOUT_URI || "http://localhost:3001"],
            frontchannelLogoutUri: process.env.HEALTH_FRONTCHANNEL_LOGOUT_URI || "http://localhost:4001/api/auth/frontchannel-logout",
            syncEndpoint: "http://health-backend:4001/api/internal/sync-profile"
        },
        {
            clientId: process.env.SOCIAL_CLIENT_ID || "social_app",
            clientSecret: process.env.SOCIAL_CLIENT_SECRET || "social-secret",
            redirectUris: [process.env.SOCIAL_REDIRECT_URI || "http://localhost:4002/api/auth/callback"],
            postLogoutRedirectUris: [process.env.SOCIAL_POST_LOGOUT_URI || "http://localhost:3002"],
            frontchannelLogoutUri: process.env.SOCIAL_FRONTCHANNEL_LOGOUT_URI || "http://localhost:4002/api/auth/frontchannel-logout",
            syncEndpoint: "http://social-backend:4002/api/internal/sync-profile"
        },
        {
            clientId: process.env.FITNESS_CLIENT_ID || "fitness_app",
            clientSecret: process.env.FITNESS_CLIENT_SECRET || "fitness-secret",
            redirectUris: [process.env.FITNESS_REDIRECT_URI || "http://localhost:4003/api/auth/callback"],
            postLogoutRedirectUris: [process.env.FITNESS_POST_LOGOUT_URI || "http://localhost:3003"],
            frontchannelLogoutUri: process.env.FITNESS_FRONTCHANNEL_LOGOUT_URI || "http://localhost:4003/api/auth/frontchannel-logout",
            syncEndpoint: "http://fitness-backend:4003/api/internal/sync-profile"
        },
    ],
};

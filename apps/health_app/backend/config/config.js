import path from "path";
import {fileURLToPath} from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from workspace root
dotenv.config({path: path.resolve(__dirname, "../../../.env")});

export default {
    port: process.env.HEALTH_PORT || 4001,
    mongodbUri: process.env.MONGO_URI_HEALTH || process.env.MONGODB_URI || "mongodb://localhost:27017/sso_health",
    frontendUrl: process.env.HEALTH_FRONTEND_URL || "http://localhost:3001",
    authBackendUrl: process.env.AUTH_BACKEND_URL || "http://localhost:4000",
    issuerUrl: process.env.ISSUER_URL || "http://localhost:4000",
    clientId: process.env.HEALTH_CLIENT_ID || "health_app",
    clientSecret: process.env.HEALTH_CLIENT_SECRET || "health-secret",
    redirectUri: process.env.HEALTH_REDIRECT_URI || "http://localhost:4001/api/auth/callback",
    postLogoutRedirectUri: process.env.HEALTH_POST_LOGOUT_URI || "http://localhost:3001",
    sessionSecret: process.env.HEALTH_SESSION_SECRET || "health-session-secret-999",
    internalApiKey: process.env.INTERNAL_API_KEY || "super-secret-internal-key-123",
};

import path from "path";
import {fileURLToPath} from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from workspace root
dotenv.config({path: path.resolve(__dirname, "../../../.env")});

export default {
    port: process.env.FITNESS_PORT || 4003,
    mongodbUri: process.env.MONGO_URI_FITNESS || process.env.MONGODB_URI || "mongodb://localhost:27017/sso_fitness",
    frontendUrl: process.env.FITNESS_FRONTEND_URL || "http://localhost:3003",
    authBackendUrl: process.env.AUTH_BACKEND_URL || "http://localhost:4000",
    issuerUrl: process.env.ISSUER_URL || "http://localhost:4000",
    clientId: process.env.FITNESS_CLIENT_ID || "fitness_app",
    clientSecret: process.env.FITNESS_CLIENT_SECRET || "fitness-secret",
    redirectUri: process.env.FITNESS_REDIRECT_URI || "http://localhost:4003/api/auth/callback",
    postLogoutRedirectUri: process.env.FITNESS_POST_LOGOUT_URI || "http://localhost:3003",
    sessionSecret: process.env.FITNESS_SESSION_SECRET || "fitness-session-secret-999",
    internalApiKey: process.env.INTERNAL_API_KEY || "super-secret-internal-key-123",
};

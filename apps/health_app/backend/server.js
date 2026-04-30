import path from "path";
import {fileURLToPath} from "url";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import config from "./config/config.js";

// Route imports
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({path: path.resolve(__dirname, "../../.env")});

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(
    cors({
        origin: config.frontendUrl,
        credentials: true,
    })
);

// Health check
app.get("/health", (req, res) => {
    res.json({status: "ok", service: "health_app"});
});

// Routes
app.use(authRoutes);
app.use(profileRoutes);

// MongoDB connection
mongoose.connect(config.mongodbUri)
    .then(() => {
        console.log("[health_app] Connected to MongoDB");
        app.listen(config.port, "0.0.0.0", () => {
            console.log(`[health_app] Server running on port ${config.port}`);
        });
    })
    .catch((err) => {
        console.error("[health_app] MongoDB connection error:", err.message);
        process.exit(1);
    });

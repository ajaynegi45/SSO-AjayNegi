import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import config from "./config/config.js";
import authRoutes from "./routes/auth.js";

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({origin: config.frontendUrl, credentials: true}));

app.use(authRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(`[Fitness] Error:`, err);
    res.status(500).json({error: err.message});
});

mongoose.connect(config.mongodbUri).then(() => {
    console.log("[Fitness] Connected to MongoDB");
    app.listen(config.port, "0.0.0.0", () => {
        console.log(`[Fitness] Server running on port ${config.port}`);
    });
}).catch(err => {
    console.error("[Fitness] MongoDB error:", err);
    process.exit(1);
});

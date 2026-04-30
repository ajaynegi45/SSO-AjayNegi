import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import config from "./config/config.js";
import { initializeKeys } from "./lib/keys.js";
import Client from "./models/Client.js";
import oidcService from "./services/oidcService.js";
import oidcController from "./controllers/oidcController.js";

// Route imports
import authorizeRoutes from "./routes/authorize.js";
import loginRoutes from "./routes/login.js";
import tokenRoutes from "./routes/token.js";
import userinfoRoutes from "./routes/userinfo.js";
import logoutRoutes from "./routes/logout.js";
import registerRoutes from "./routes/register.js";
import jwksRoutes from "./routes/jwks.js";
import profileRoutes from "./routes/profile.js";

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: config.corsOrigins,
    credentials: true,
  })
);

// OIDC Discovery
app.get("/.well-known/openid-configuration", (req, res) => oidcController.getDiscovery(req, res));

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "auth_app" });
});

// Routes
app.use(authorizeRoutes);
app.use(loginRoutes);
app.use(tokenRoutes);
app.use(userinfoRoutes);
app.use(logoutRoutes);
app.use(registerRoutes);
app.use(jwksRoutes);
app.use(profileRoutes);

// Global Error Handler (Express 5)
app.use((err, req, res, next) => {
  console.error(`[Error] ${req.method} ${req.url}:`, err);
  const status = err.status || 500;
  res.status(status).json({
    error: err.name || "server_error",
    error_description: err.message || "Internal server error",
  });
});

async function loadClients() {
  for (const c of config.clients) {
    await Client.findOneAndUpdate({ clientId: c.clientId }, c, { upsert: true, new: true });
  }
  console.log(`[auth_app] Loaded ${config.clients.length} registered clients`);
}

mongoose.connect(config.mongodbUri).then(async () => {
    console.log("[auth_app] Connected to MongoDB");
    await initializeKeys();
    await loadClients();
    app.listen(config.port, "0.0.0.0", () => {
      console.log(`[auth_app] Identity Provider running on port ${config.port}`);
    });
  })
  .catch((err) => {
    console.error("[auth_app] MongoDB connection error:", err.message);
    process.exit(1);
  });

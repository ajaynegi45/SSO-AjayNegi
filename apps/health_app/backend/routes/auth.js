import express from "express";
import authController from "../controllers/authController.js";

const router = express.Router();

router.get("/api/auth/login", (req, res) => authController.login(req, res));
router.get("/api/auth/callback", (req, res) => authController.callback(req, res));
router.get("/api/auth/session", (req, res) => authController.getSession(req, res));
router.post("/api/auth/refresh", (req, res) => authController.refresh(req, res));
router.post("/api/auth/logout", (req, res) => authController.logout(req, res));
router.get("/api/auth/frontchannel-logout", (req, res) => authController.frontChannelLogout(req, res));

export default router;

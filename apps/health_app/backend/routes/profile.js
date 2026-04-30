import express from "express";
import profileController from "../controllers/profileController.js";

const router = express.Router();

router.put("/api/profile", (req, res) => profileController.updateProfile(req, res));
router.post("/api/internal/sync-profile", (req, res) => profileController.syncProfile(req, res));

export default router;

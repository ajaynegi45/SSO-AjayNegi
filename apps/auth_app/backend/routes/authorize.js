import express from "express";
import authController from "../controllers/authController.js";

const router = express.Router();

router.get("/authorize", (req, res) => authController.authorize(req, res));

export default router;

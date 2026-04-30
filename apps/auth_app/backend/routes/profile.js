import express from "express";
import userController from "../controllers/userController.js";

const router = express.Router();

router.put("/api/users/profile", (req, res) => userController.updateProfile(req, res));

export default router;

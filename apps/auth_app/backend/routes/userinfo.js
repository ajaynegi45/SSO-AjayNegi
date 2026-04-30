import express from "express";
import userController from "../controllers/userController.js";

const router = express.Router();

router.get("/userinfo", (req, res) => userController.getUserInfo(req, res));

export default router;

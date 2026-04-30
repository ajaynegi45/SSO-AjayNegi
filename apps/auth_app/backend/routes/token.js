import express from "express";
import tokenController from "../controllers/tokenController.js";

const router = express.Router();

router.post("/token", (req, res) => tokenController.handleToken(req, res));

export default router;

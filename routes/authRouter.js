import express from "express";
import { login,register } from "../controllers/authControllers.js";
import { logout, getCurrentUser } from "../controllers/authControllers.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";



const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", authMiddleware, logout);
router.get("/current", authMiddleware, getCurrentUser);

export default router;
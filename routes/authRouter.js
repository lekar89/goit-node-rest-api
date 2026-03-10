import express from "express";
import { login,register } from "../controllers/authControllers.js";
import { logout, getCurrentUser } from "../controllers/authControllers.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadAvatar.js";
import { updateAvatar } from "../controllers/authControllers.js";
import { verifyEmail, resendVerificationEmail } from "../controllers/authControllers.js";




const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", authMiddleware, logout);
router.get("/current", authMiddleware, getCurrentUser);
router.patch("/avatars", authMiddleware, upload.single("avatar"), updateAvatar);
authRouter.get("/verify/:verificationToken", verifyEmail);
authRouter.post("/verify", resendVerificationEmail);


export default router;
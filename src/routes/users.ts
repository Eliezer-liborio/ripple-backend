import { Router } from "express";
import * as userController from "../controllers/userController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

// Públicas
router.post("/signup", userController.signup);
router.post("/login", userController.login);
router.post("/refresh", userController.refreshAccessToken);
router.post("/logout", userController.logout);
router.get("/:userId", userController.getUser);

// Protegidas
router.get("/me", authMiddleware, userController.getMe);
router.patch("/me", authMiddleware, userController.updateMe);

export default router;

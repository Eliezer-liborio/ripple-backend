import { Router } from "express";
import * as experienceController from "../controllers/experienceController.js";
import { authMiddleware, optionalAuthMiddleware } from "../middleware/auth.js";

const router = Router();

// Públicas
router.get("/", optionalAuthMiddleware, experienceController.getExperiences);
router.get("/creator/:creatorId", experienceController.getExperiencesByCreator);
router.get("/:id", experienceController.getExperience);

// Protegidas
router.post("/", authMiddleware, experienceController.createExperience);
router.patch("/:id", authMiddleware, experienceController.updateExperience);
router.delete("/:id", authMiddleware, experienceController.deleteExperience);

export default router;

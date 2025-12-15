import { Router } from "express";
import * as videoController from "../controllers/videoController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

// Públicas
router.get("/:id", videoController.getVideo);
router.get("/creator/:creatorId", videoController.getVideosByCreator);

// Protegidas
router.post("/", authMiddleware, videoController.createVideo);
router.patch("/:id", authMiddleware, videoController.updateVideo);
router.patch("/:id/views", videoController.updateVideoViews);
router.delete("/:id", authMiddleware, videoController.deleteVideo);

export default router;

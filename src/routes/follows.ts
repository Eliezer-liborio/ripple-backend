import { Router } from "express";
import * as followController from "../controllers/followController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

// Públicas
router.get("/:userId/followers", followController.getFollowers);
router.get("/:userId/following", followController.getFollowing);
router.get("/:followerId/is-following/:followingId", followController.isFollowing);

// Protegidas
router.post("/", authMiddleware, followController.followUser);
router.delete("/:followerId/:followingId", authMiddleware, followController.unfollowUser);

export default router;

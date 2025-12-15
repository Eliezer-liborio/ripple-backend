import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import { createError, asyncHandler } from "../middleware/errorHandler.js";
import { z } from "zod";

const followSchema = z.object({
  followerId: z.string(),
  followingId: z.string(),
});

/**
 * POST /api/follows
 * Seguir um usuário
 */
export const followUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw createError(401, "Não autenticado");
  }

  const data = followSchema.parse(req.body);

  // Verificar se está tentando seguir a si mesmo
  if (data.followerId === data.followingId) {
    throw createError(400, "Você não pode seguir a si mesmo");
  }

  // Verificar se o usuário que será seguido existe
  const followingUser = await prisma.user.findUnique({
    where: { id: data.followingId },
  });

  if (!followingUser) {
    throw createError(404, "Usuário não encontrado");
  }

  // Verificar se já está seguindo
  const existingFollow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: data.followerId,
        followingId: data.followingId,
      },
    },
  });

  if (existingFollow) {
    throw createError(409, "Você já está seguindo este usuário");
  }

  const follow = await prisma.follow.create({
    data,
  });

  res.status(201).json(follow);
});

/**
 * DELETE /api/follows/:followerId/:followingId
 * Deixar de seguir um usuário
 */
export const unfollowUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw createError(401, "Não autenticado");
  }

  const { followerId, followingId } = req.params;

  // Verificar se o usuário está tentando deixar de seguir a si mesmo
  if (followerId === followingId) {
    throw createError(400, "Você não pode deixar de seguir a si mesmo");
  }

  const follow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId,
        followingId,
      },
    },
  });

  if (!follow) {
    throw createError(404, "Você não está seguindo este usuário");
  }

  await prisma.follow.delete({
    where: {
      followerId_followingId: {
        followerId,
        followingId,
      },
    },
  });

  res.json({ success: true });
});

/**
 * GET /api/follows/:followerId/is-following/:followingId
 * Verificar se está seguindo um usuário
 */
export const isFollowing = asyncHandler(async (req: Request, res: Response) => {
  const { followerId, followingId } = req.params;

  const follow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId,
        followingId,
      },
    },
  });

  res.json({
    isFollowing: !!follow,
  });
});

/**
 * GET /api/follows/:userId/followers
 * Listar seguidores de um usuário
 */
export const getFollowers = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { skip = 0, take = 20 } = req.query;

  // Verificar se o usuário existe
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw createError(404, "Usuário não encontrado");
  }

  const followers = await prisma.follow.findMany({
    where: { followingId: userId },
    skip: parseInt(skip as string),
    take: parseInt(take as string),
    include: {
      follower: {
        select: {
          id: true,
          userId: true,
          name: true,
          avatar: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const total = await prisma.follow.count({ where: { followingId: userId } });

  res.json({
    data: followers,
    total,
    skip: parseInt(skip as string),
    take: parseInt(take as string),
  });
});

/**
 * GET /api/follows/:userId/following
 * Listar usuários que um usuário está seguindo
 */
export const getFollowing = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { skip = 0, take = 20 } = req.query;

  // Verificar se o usuário existe
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw createError(404, "Usuário não encontrado");
  }

  const following = await prisma.follow.findMany({
    where: { followerId: userId },
    skip: parseInt(skip as string),
    take: parseInt(take as string),
    include: {
      following: {
        select: {
          id: true,
          userId: true,
          name: true,
          avatar: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const total = await prisma.follow.count({ where: { followerId: userId } });

  res.json({
    data: following,
    total,
    skip: parseInt(skip as string),
    take: parseInt(take as string),
  });
});

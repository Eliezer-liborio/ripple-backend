import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import { createVideoSchema, updateVideoSchema } from "../schemas/content.js";
import { createError, asyncHandler } from "../middleware/errorHandler.js";

/**
 * POST /api/videos
 * Criar novo vídeo
 */
export const createVideo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw createError(401, "Não autenticado");
  }

  const data = createVideoSchema.parse(req.body);

  // Verificar se o criador é o usuário autenticado
  if (data.creatorId !== req.user.id) {
    throw createError(403, "Você só pode criar vídeos para sua própria conta");
  }

  const video = await prisma.video.create({
    data,
  });

  res.status(201).json(video);
});

/**
 * GET /api/videos/:id
 * Obter detalhes de um vídeo
 */
export const getVideo = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const video = await prisma.video.findUnique({
    where: { id },
    include: {
      creator: {
        select: {
          id: true,
          userId: true,
          name: true,
          avatar: true,
        },
      },
    },
  });

  if (!video) {
    throw createError(404, "Vídeo não encontrado");
  }

  res.json(video);
});

/**
 * GET /api/videos/creator/:creatorId
 * Listar vídeos de um criador
 */
export const getVideosByCreator = asyncHandler(async (req: Request, res: Response) => {
  const { creatorId } = req.params;
  const { skip = 0, take = 20 } = req.query;

  const videos = await prisma.video.findMany({
    where: { creatorId },
    skip: parseInt(skip as string),
    take: parseInt(take as string),
    orderBy: { createdAt: "desc" },
    include: {
      creator: {
        select: {
          id: true,
          userId: true,
          name: true,
          avatar: true,
        },
      },
    },
  });

  const total = await prisma.video.count({ where: { creatorId } });

  res.json({
    data: videos,
    total,
    skip: parseInt(skip as string),
    take: parseInt(take as string),
  });
});

/**
 * PATCH /api/videos/:id/views
 * Incrementar visualizações
 */
export const updateVideoViews = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const video = await prisma.video.findUnique({
    where: { id },
  });

  if (!video) {
    throw createError(404, "Vídeo não encontrado");
  }

  const updated = await prisma.video.update({
    where: { id },
    data: {
      views: video.views + 1,
    },
  });

  res.json(updated);
});

/**
 * PATCH /api/videos/:id
 * Atualizar vídeo
 */
export const updateVideo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw createError(401, "Não autenticado");
  }

  const { id } = req.params;
  const data = updateVideoSchema.parse(req.body);

  const video = await prisma.video.findUnique({
    where: { id },
  });

  if (!video) {
    throw createError(404, "Vídeo não encontrado");
  }

  if (video.creatorId !== req.user.id) {
    throw createError(403, "Você não tem permissão para atualizar este vídeo");
  }

  const updated = await prisma.video.update({
    where: { id },
    data,
  });

  res.json(updated);
});

/**
 * DELETE /api/videos/:id
 * Deletar vídeo
 */
export const deleteVideo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw createError(401, "Não autenticado");
  }

  const { id } = req.params;

  const video = await prisma.video.findUnique({
    where: { id },
  });

  if (!video) {
    throw createError(404, "Vídeo não encontrado");
  }

  if (video.creatorId !== req.user.id) {
    throw createError(403, "Você não tem permissão para deletar este vídeo");
  }

  await prisma.video.delete({
    where: { id },
  });

  res.json({ success: true });
});

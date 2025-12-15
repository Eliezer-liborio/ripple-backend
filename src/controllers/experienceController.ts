import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import { createExperienceSchema, updateExperienceSchema } from "../schemas/content.js";
import { createError, asyncHandler } from "../middleware/errorHandler.js";

/**
 * POST /api/experiences
 * Criar nova experiência
 */
export const createExperience = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw createError(401, "Não autenticado");
  }

  const data = createExperienceSchema.parse(req.body);

  // Verificar se o criador é o usuário autenticado
  if (data.creatorId !== req.user.id) {
    throw createError(403, "Você só pode criar experiências para sua própria conta");
  }

  const experience = await prisma.experience.create({
    data,
  });

  res.status(201).json(experience);
});

/**
 * GET /api/experiences
 * Listar todas as experiências
 */
export const getExperiences = asyncHandler(async (req: Request, res: Response) => {
  const { category, isLive, skip = 0, take = 20 } = req.query;

  const where: any = {};

  if (category) {
    where.category = category;
  }

  if (isLive === "true") {
    where.isLive = true;
  }

  const experiences = await prisma.experience.findMany({
    where,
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

  const total = await prisma.experience.count({ where });

  res.json({
    data: experiences,
    total,
    skip: parseInt(skip as string),
    take: parseInt(take as string),
  });
});

/**
 * GET /api/experiences/creator/:creatorId
 * Listar experiências de um criador
 */
export const getExperiencesByCreator = asyncHandler(async (req: Request, res: Response) => {
  const { creatorId } = req.params;
  const { skip = 0, take = 20 } = req.query;

  const experiences = await prisma.experience.findMany({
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

  const total = await prisma.experience.count({ where: { creatorId } });

  res.json({
    data: experiences,
    total,
    skip: parseInt(skip as string),
    take: parseInt(take as string),
  });
});

/**
 * GET /api/experiences/:id
 * Obter detalhes de uma experiência
 */
export const getExperience = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const experience = await prisma.experience.findUnique({
    where: { id },
    include: {
      creator: {
        select: {
          id: true,
          userId: true,
          name: true,
          avatar: true,
          bio: true,
        },
      },
      videos: {
        select: {
          id: true,
          title: true,
          thumbnail: true,
          duration: true,
          views: true,
        },
      },
    },
  });

  if (!experience) {
    throw createError(404, "Experiência não encontrada");
  }

  res.json(experience);
});

/**
 * PATCH /api/experiences/:id
 * Atualizar experiência
 */
export const updateExperience = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw createError(401, "Não autenticado");
  }

  const { id } = req.params;
  const data = updateExperienceSchema.parse(req.body);

  // Verificar se o usuário é o criador
  const experience = await prisma.experience.findUnique({
    where: { id },
  });

  if (!experience) {
    throw createError(404, "Experiência não encontrada");
  }

  if (experience.creatorId !== req.user.id) {
    throw createError(403, "Você não tem permissão para atualizar esta experiência");
  }

  const updated = await prisma.experience.update({
    where: { id },
    data,
  });

  res.json(updated);
});

/**
 * DELETE /api/experiences/:id
 * Deletar experiência
 */
export const deleteExperience = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw createError(401, "Não autenticado");
  }

  const { id } = req.params;

  const experience = await prisma.experience.findUnique({
    where: { id },
  });

  if (!experience) {
    throw createError(404, "Experiência não encontrada");
  }

  if (experience.creatorId !== req.user.id) {
    throw createError(403, "Você não tem permissão para deletar esta experiência");
  }

  await prisma.experience.delete({
    where: { id },
  });

  res.json({ success: true });
});

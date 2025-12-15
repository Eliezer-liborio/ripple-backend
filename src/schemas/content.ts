import { z } from "zod";

export const createExperienceSchema = z.object({
  title: z.string().min(3, "Título deve ter pelo menos 3 caracteres").max(200),
  description: z.string().max(2000).optional(),
  category: z.enum(["music", "education", "entertainment", "debate", "community"]),
  tags: z.array(z.string()).optional(),
  duration: z.number().int().positive("Duração deve ser positiva"),
  isLive: z.boolean().default(false),
  creatorId: z.string(),
  creatorName: z.string(),
});

export const updateExperienceSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().max(2000).optional(),
  category: z.enum(["music", "education", "entertainment", "debate", "community"]).optional(),
  tags: z.array(z.string()).optional(),
  duration: z.number().int().positive().optional(),
  isLive: z.boolean().optional(),
  participants: z.number().int().nonnegative().optional(),
  engagement: z.number().int().nonnegative().optional(),
});

export const createVideoSchema = z.object({
  title: z.string().min(3, "Título deve ter pelo menos 3 caracteres").max(200),
  description: z.string().max(2000).optional(),
  url: z.string().url("URL inválida"),
  thumbnail: z.string().url().optional(),
  duration: z.number().int().positive("Duração deve ser positiva"),
  creatorId: z.string(),
  creatorName: z.string(),
  experienceId: z.string().optional(),
});

export const updateVideoSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().max(2000).optional(),
  thumbnail: z.string().url().optional(),
  duration: z.number().int().positive().optional(),
});

export type CreateExperienceInput = z.infer<typeof createExperienceSchema>;
export type UpdateExperienceInput = z.infer<typeof updateExperienceSchema>;
export type CreateVideoInput = z.infer<typeof createVideoSchema>;
export type UpdateVideoInput = z.infer<typeof updateVideoSchema>;

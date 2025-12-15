import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import { hashPassword, comparePassword } from "../utils/password.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { signupSchema, loginSchema, updateUserSchema, refreshTokenSchema } from "../schemas/user.js";
import { createError, asyncHandler } from "../middleware/errorHandler.js";

/**
 * POST /api/users/signup
 * Criar nova conta
 */
export const signup = asyncHandler(async (req: Request, res: Response) => {
  const data = signupSchema.parse(req.body);

  // Verificar se usuário já existe
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { userId: data.userId },
        { email: data.email || undefined },
        { phone: data.phone || undefined },
      ],
    },
  });

  if (existingUser) {
    throw createError(409, "Usuário já existe");
  }

  // Hash da senha
  const hashedPassword = await hashPassword(data.password);

  // Criar usuário
  const user = await prisma.user.create({
    data: {
      userId: data.userId,
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      password: hashedPassword,
    },
  });

  // Gerar tokens
  const accessToken = generateAccessToken(user.userId, user.id);
  const refreshToken = generateRefreshToken(user.userId, user.id);

  res.status(201).json({
    id: user.id,
    userId: user.userId,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    accessToken,
    refreshToken,
  });
});

/**
 * POST /api/users/login
 * Fazer login
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);

  // Buscar usuário por email ou telefone
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: data.emailOrPhone }, { phone: data.emailOrPhone }, { userId: data.emailOrPhone }],
    },
  });

  if (!user) {
    throw createError(401, "Email/telefone ou senha incorretos");
  }

  // Verificar senha
  const passwordMatch = await comparePassword(data.password, user.password);

  if (!passwordMatch) {
    throw createError(401, "Email/telefone ou senha incorretos");
  }

  // Gerar tokens
  const accessToken = generateAccessToken(user.userId, user.id);
  const refreshToken = generateRefreshToken(user.userId, user.id);

  res.json({
    id: user.id,
    userId: user.userId,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    accessToken,
    refreshToken,
  });
});

/**
 * POST /api/users/refresh
 * Renovar access token
 */
export const refreshAccessToken = asyncHandler(async (req: Request, res: Response) => {
  const data = refreshTokenSchema.parse(req.body);

  const payload = verifyRefreshToken(data.refreshToken);

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
  });

  if (!user) {
    throw createError(401, "Usuário não encontrado");
  }

  const accessToken = generateAccessToken(user.userId, user.id);

  res.json({ accessToken });
});

/**
 * POST /api/users/logout
 * Fazer logout (invalidar refresh token)
 */
export const logout = asyncHandler(async (req: Request, res: Response) => {
  const data = refreshTokenSchema.parse(req.body);

  // Aqui você pode invalidar o refresh token no banco se necessário
  // Por enquanto, apenas retornamos sucesso

  res.json({ success: true });
});

/**
 * GET /api/users/me
 * Obter dados do usuário autenticado
 */
export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw createError(401, "Não autenticado");
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      userId: true,
      name: true,
      email: true,
      phone: true,
      avatar: true,
      bio: true,
      interests: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw createError(404, "Usuário não encontrado");
  }

  res.json(user);
});

/**
 * GET /api/users/:userId
 * Obter dados de um usuário específico
 */
export const getUser = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.params;

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ userId }, { id: userId }],
    },
    select: {
      id: true,
      userId: true,
      name: true,
      avatar: true,
      bio: true,
      interests: true,
      createdAt: true,
      _count: {
        select: {
          followers: true,
          following: true,
          createdExperiences: true,
        },
      },
    },
  });

  if (!user) {
    throw createError(404, "Usuário não encontrado");
  }

  res.json(user);
});

/**
 * PATCH /api/users/me
 * Atualizar dados do usuário autenticado
 */
export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw createError(401, "Não autenticado");
  }

  const data = updateUserSchema.parse(req.body);

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data,
    select: {
      id: true,
      userId: true,
      name: true,
      email: true,
      phone: true,
      avatar: true,
      bio: true,
      interests: true,
    },
  });

  res.json(user);
});

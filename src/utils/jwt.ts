import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export interface JWTPayload {
  userId: string;
  id: string;
  iat?: number;
  exp?: number;
}

/**
 * Gerar Access Token (curta duração)
 */
export function generateAccessToken(userId: string, id: string): string {
  return jwt.sign({ userId, id }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

/**
 * Gerar Refresh Token (longa duração)
 */
export function generateRefreshToken(userId: string, id: string): string {
  return jwt.sign({ userId, id }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
}

/**
 * Verificar Access Token
 */
export function verifyAccessToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, env.JWT_SECRET) as JWTPayload;
  } catch (error) {
    throw new Error("Token inválido ou expirado");
  }
}

/**
 * Verificar Refresh Token
 */
export function verifyRefreshToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as JWTPayload;
  } catch (error) {
    throw new Error("Refresh token inválido ou expirado");
  }
}

/**
 * Decodificar token sem verificar (para debug)
 */
export function decodeToken(token: string): JWTPayload | null {
  try {
    return jwt.decode(token) as JWTPayload;
  } catch {
    return null;
  }
}

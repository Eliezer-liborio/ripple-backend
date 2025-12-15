import { Request, Response, NextFunction } from "express";

export interface AppError extends Error {
  statusCode?: number;
  details?: unknown;
}

/**
 * Middleware de tratamento de erros
 */
export function errorHandler(err: AppError, req: Request, res: Response, next: NextFunction) {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Erro interno do servidor";

  console.error(`[${statusCode}] ${message}`, err);

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === "development" && { details: err.details, stack: err.stack }),
  });
}

/**
 * Wrapper para rotas assíncronas
 * Captura erros e passa para o middleware de erro
 */
export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Criar erro customizado
 */
export function createError(statusCode: number, message: string, details?: unknown): AppError {
  const error = new Error(message) as AppError;
  error.statusCode = statusCode;
  error.details = details;
  return error;
}

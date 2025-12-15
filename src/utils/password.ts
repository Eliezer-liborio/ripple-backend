import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

/**
 * Hash de senha
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Comparar senha com hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Validar força da senha
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 6) {
    errors.push("Senha deve ter pelo menos 6 caracteres");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Senha deve conter letras minúsculas");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Senha deve conter letras maiúsculas");
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Senha deve conter números");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

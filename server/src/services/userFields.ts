import { z } from 'zod';

/** Campos comuns às contas. O utilizador não pode ter "@", para não se confundir com um email. */
export const userFields = {
  name: z.string().trim().min(2).max(100),
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9._-]{3,30}$/, 'Utilizador: 3 a 30 letras, números, ponto, _ ou -'),
  email: z.string().trim().toLowerCase().pipe(z.email().max(190)),
  // O bcrypt ignora o que passa dos 72 bytes
  password: z
    .string()
    .min(8, 'A password tem de ter pelo menos 8 caracteres')
    .refine((value) => Buffer.byteLength(value) <= 72, 'A password é demasiado longa'),
  role: z.enum(['ADMIN', 'MANAGER', 'STAFF']),
};

/** Colunas de um utilizador que podem sair da API (nunca o hash). */
export const publicUser = {
  id: true,
  name: true,
  username: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
} as const;

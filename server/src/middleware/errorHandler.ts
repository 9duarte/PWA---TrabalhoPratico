import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../services/errors.js';

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: 'Recurso não encontrado' });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Dados inválidos', details: err.issues });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  // Códigos do Prisma: valor único repetido e conflito entre transações
  const code = (err as { code?: unknown }).code;
  if (code === 'P2002') {
    res.status(409).json({ error: 'O utilizador ou o email já estão a ser usados' });
    return;
  }
  if (code === 'P2034') {
    res.status(409).json({ error: 'Operação em conflito com outra. Tente novamente' });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Erro interno' });
}

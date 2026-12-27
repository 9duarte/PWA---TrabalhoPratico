import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';

const id = z.coerce.number().int().positive();

const publishedPoint = {
  status: 'PUBLISHED',
  room: { status: 'PUBLISHED' },
} satisfies Prisma.PointWhereInput;

/** Ficheiros que um visitante pode ver: os do museu e os de conteúdos publicados. */
const publicFile: Prisma.FileWhereInput = {
  OR: [
    { museums: { some: {} } },
    { rooms: { some: { status: 'PUBLISHED' } } },
    { points: { some: publishedPoint } },
    { point: publishedPoint },
    { products: { some: { status: 'PUBLISHED' } } },
  ],
};

async function sendFile(res: Response, where: Prisma.FileWhereInput) {
  const file = await prisma.file.findFirst({ where });
  if (!file) return false;
  res.set({
    'Content-Type': file.mimeType,
    'X-Content-Type-Options': 'nosniff',
    // O browser guarda a cópia mas pergunta sempre: um conteúdo pode ser despublicado
    'Cache-Control': 'private, no-cache',
  });
  res.send(Buffer.from(file.data));
  return true;
}

/** Responde se o ficheiro for público; senão, passa à verificação da sessão. */
export async function getPublicFile(req: Request, res: Response, next: NextFunction) {
  if (!(await sendFile(res, { id: id.parse(req.params.id), ...publicFile }))) next();
}

/** Para a equipa do museu: inclui ficheiros de rascunhos. */
export async function getAnyFile(req: Request, res: Response) {
  if (!(await sendFile(res, { id: id.parse(req.params.id) }))) {
    throw new HttpError(404, 'Ficheiro não encontrado');
  }
}

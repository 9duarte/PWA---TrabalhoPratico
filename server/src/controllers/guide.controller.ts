/** Conteúdos que os visitantes veem: só o que está publicado. */
import type { Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { visibleChallenge } from '../services/answers.js';
import { HttpError } from '../services/errors.js';
import { visiblePoint } from '../services/rooms.js';
import { findVisitor } from '../services/visitor.js';
import { pointCategories } from './points.controller.js';
import { pointMedia } from './pointMedia.controller.js';

const listSchema = z.object({
  search: z.string().trim().max(100).default(''),
  category: z.enum(pointCategories).optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export async function listGuidePoints(req: Request, res: Response) {
  const { search, category, page, pageSize } = listSchema.parse(req.query);
  const where: Prisma.PointWhereInput = {
    ...visiblePoint,
    category,
    title: search ? { contains: search } : undefined,
  };
  const [items, total] = await Promise.all([
    prisma.point.findMany({
      where,
      select: {
        id: true,
        code: true,
        title: true,
        category: true,
        imageId: true,
        room: { select: { name: true } },
      },
      orderBy: [{ title: 'asc' }, { id: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.point.count({ where }),
  ]);
  res.json({ items, total, page, pageSize });
}

/** A pergunta e as opções. A resposta certa só segue depois de o visitante responder. */
export async function getGuideChallenge(req: Request, res: Response) {
  const challengeId = z.coerce.number().int().positive().parse(req.params.id);
  const visitor = await findVisitor(req);
  const challenge = await prisma.challenge.findFirst({
    where: visibleChallenge(challengeId),
    select: {
      id: true,
      title: true,
      question: true,
      explanation: true,
      score: true,
      point: { select: { code: true, title: true } },
      options: { orderBy: { position: 'asc' }, select: { id: true, text: true, isCorrect: true } },
    },
  });
  if (!challenge) throw new HttpError(404, 'Desafio não encontrado');
  const answer =
    visitor &&
    (await prisma.answer.findUnique({
      where: { sessionId_challengeId: { sessionId: visitor.id, challengeId } },
    }));

  const { options, explanation, ...data } = challenge;
  res.json({
    challenge: { ...data, options: options.map(({ id, text }) => ({ id, text })) },
    result: answer && {
      optionId: answer.optionId,
      correct: answer.correct,
      pointsAwarded: answer.pointsAwarded,
      correctOptionId: options.find((option) => option.isCorrect)?.id,
      explanation,
    },
  });
}

/** Percursos que se podem escolher. */
export async function listGuideTrails(_req: Request, res: Response) {
  const trails = await prisma.trail.findMany({
    where: { status: 'PUBLISHED' },
    select: { id: true, name: true, durationMinutes: true },
    orderBy: { name: 'asc' },
  });
  res.json({ trails });
}

/** Tudo o que a página de um ponto mostra. Também serve a pré-visualização do backoffice. */
export const guidePointSelect = {
  id: true,
  code: true,
  title: true,
  description: true,
  category: true,
  status: true,
  layout: true,
  sections: true,
  room: { select: { id: true, name: true, status: true } },
  challenges: {
    where: { status: 'PUBLISHED' },
    orderBy: { id: 'asc' },
    select: { id: true, title: true },
  },
  ...pointMedia,
} satisfies Prisma.PointSelect;

export async function getGuidePoint(req: Request, res: Response) {
  // Aceita o código escrito à mão em minúsculas
  const code = z.string().trim().toUpperCase().max(20).parse(req.params.code);
  const point = await prisma.point.findUnique({
    where: { code },
    select: guidePointSelect,
  });
  // Um QR impresso continua a existir depois de o ponto ser arquivado
  if (point?.status === 'ARCHIVED') throw new HttpError(410, 'Peça indisponível');
  if (!point || point.status !== 'PUBLISHED' || point.room.status !== 'PUBLISHED') {
    throw new HttpError(404, 'Ponto não encontrado');
  }

  const visitor = await findVisitor(req);
  const visit =
    visitor &&
    (await prisma.visit.findUnique({
      where: { sessionId_pointId: { sessionId: visitor.id, pointId: point.id } },
    }));
  res.json({ point, visited: Boolean(visit) });
}

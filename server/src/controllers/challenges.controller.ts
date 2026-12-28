import type { Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';
import type { SessionUser } from '../middleware/auth.js';
import { prisma } from '../models/prisma.js';
import { createChallenge, editChallenge } from '../services/challenges.js';
import { deleteChallenge } from '../services/deletion.js';
import { HttpError } from '../services/errors.js';

const id = z.coerce.number().int().positive();

const listSchema = z.object({
  search: z.string().trim().max(100).default(''),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  pointId: id.optional(),
  sort: z.enum(['title', 'score', 'status', 'id']).default('title'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

const challengeSchema = z
  .object({
    title: z.string().trim().min(2).max(150),
    question: z.string().trim().min(2).max(2000),
    explanation: z
      .string()
      .trim()
      .max(2000)
      .nullish()
      .transform((value) => value || null),
    score: z.coerce.number().int().min(1).max(100),
    pointId: id,
    options: z.array(z.string().trim().min(1).max(190)).min(2).max(4),
    correctIndex: z.coerce.number().int().min(0),
  })
  .refine((data) => data.correctIndex < data.options.length, {
    message: 'Indique qual das opções está certa',
    path: ['correctIndex'],
  });

const include = {
  point: { select: { title: true } },
  options: { orderBy: { position: 'asc' }, select: { text: true, isCorrect: true } },
  _count: { select: { answers: true } },
} satisfies Prisma.ChallengeInclude;

async function findChallenge(challengeId: number) {
  const challenge = await prisma.challenge.findUnique({ where: { id: challengeId }, include });
  if (!challenge) throw new HttpError(404, 'Desafio não encontrado');
  return challenge;
}

export async function listChallenges(req: Request, res: Response) {
  const { search, status, pointId, sort, order, page, pageSize } = listSchema.parse(req.query);
  const where: Prisma.ChallengeWhereInput = {
    pointId,
    status: status ?? { not: 'ARCHIVED' },
    OR: search ? [{ title: { contains: search } }, { question: { contains: search } }] : undefined,
  };
  const [items, total] = await Promise.all([
    prisma.challenge.findMany({
      where,
      include,
      orderBy: [{ [sort]: order }, { id: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.challenge.count({ where }),
  ]);
  res.json({ items, total, page, pageSize });
}

/** Pontos onde se podem colocar desafios. */
export async function listChallengePoints(_req: Request, res: Response) {
  const points = await prisma.point.findMany({
    where: { status: { not: 'ARCHIVED' } },
    select: { id: true, title: true },
    orderBy: { title: 'asc' },
  });
  res.json({ points });
}

export async function addChallenge(req: Request, res: Response) {
  const challengeId = await createChallenge(challengeSchema.parse(req.body));
  res.status(201).json({ challenge: await findChallenge(challengeId) });
}

export async function updateChallenge(req: Request, res: Response) {
  const challengeId = id.parse(req.params.id);
  const { role } = res.locals.user as SessionUser;
  await editChallenge(challengeId, role, challengeSchema.parse(req.body));
  res.json({ challenge: await findChallenge(challengeId) });
}

export async function changeChallengeStatus(req: Request, res: Response) {
  const challengeId = id.parse(req.params.id);
  const { status } = z.object({ status: z.enum(['DRAFT', 'PUBLISHED']) }).parse(req.body);
  const { count } = await prisma.challenge.updateMany({
    where: { id: challengeId },
    data: { status },
  });
  if (!count) throw new HttpError(404, 'Desafio não encontrado');
  res.json({ challenge: await findChallenge(challengeId), warnings: [] });
}

export async function removeChallenge(req: Request, res: Response) {
  res.json({ result: await deleteChallenge(id.parse(req.params.id)) });
}

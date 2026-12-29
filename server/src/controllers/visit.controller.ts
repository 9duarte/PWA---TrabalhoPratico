import type { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../models/prisma.js';
import { answerChallenge } from '../services/answers.js';
import { HttpError } from '../services/errors.js';
import { awardCompletion, trailProgress } from '../services/progress.js';
import { visiblePoint } from '../services/rooms.js';
import { findVisitor, startVisitor } from '../services/visitor.js';

/** Resumo da visita: pontos visitados, respostas, pontuação, distinções e percurso escolhido. */
async function summary(sessionId: string) {
  const session = await prisma.visitorSession.findUniqueOrThrow({
    where: { id: sessionId },
    select: {
      expiresAt: true,
      activeTrailId: true,
      visits: {
        orderBy: { createdAt: 'asc' },
        select: { createdAt: true, point: { select: { code: true, title: true } } },
      },
      answers: {
        orderBy: { createdAt: 'asc' },
        select: {
          correct: true,
          pointsAwarded: true,
          challenge: { select: { id: true, title: true } },
        },
      },
      completions: {
        orderBy: { completedAt: 'asc' },
        select: { completedAt: true, trail: { select: { id: true, name: true } } },
      },
    },
  });
  return {
    ...session,
    score: session.answers.reduce((total, answer) => total + answer.pointsAwarded, 0),
    trail: session.activeTrailId && (await trailProgress(sessionId, session.activeTrailId)),
  };
}

/** A visita em curso; se não houver, começa uma. */
export const currentOrNew = async (req: Request, res: Response) =>
  (await findVisitor(req)) ?? (await startVisitor(res));

export async function getVisit(req: Request, res: Response) {
  const session = await findVisitor(req);
  res.json({ visit: session && (await summary(session.id)) });
}

/** Inicia a visita; se já houver uma válida, mantém-na. */
export async function startVisit(req: Request, res: Response) {
  const session = await currentOrNew(req, res);
  res.json({ visit: await summary(session.id) });
}

export async function markVisited(req: Request, res: Response) {
  const code = z.string().trim().toUpperCase().max(20).parse(req.params.code);
  const point = await prisma.point.findFirst({
    where: { code, ...visiblePoint },
    select: { id: true },
  });
  if (!point) throw new HttpError(404, 'Ponto não encontrado');

  const session = await currentOrNew(req, res);
  // A chave (sessão, ponto) impede visitas repetidas
  await prisma.visit.createMany({
    data: [{ sessionId: session.id, pointId: point.id }],
    skipDuplicates: true,
  });
  res.json({ completed: await awardCompletion(session.id) });
}

export async function chooseTrail(req: Request, res: Response) {
  const { trailId } = z.object({ trailId: z.number().int().positive().nullable() }).parse(req.body);
  if (trailId) {
    const trail = await prisma.trail.findFirst({ where: { id: trailId, status: 'PUBLISHED' } });
    if (!trail) throw new HttpError(404, 'Percurso não encontrado');
  }

  const session = await currentOrNew(req, res);
  await prisma.visitorSession.update({
    where: { id: session.id },
    data: { activeTrailId: trailId },
  });
  // Pode já estar tudo feito antes de o percurso ser escolhido
  const completed = await awardCompletion(session.id);
  res.json({ completed, visit: await summary(session.id) });
}

export async function answer(req: Request, res: Response) {
  const challengeId = z.coerce.number().int().positive().parse(req.params.id);
  const { optionId } = z.object({ optionId: z.number().int().positive() }).parse(req.body);
  const session = await currentOrNew(req, res);
  await answerChallenge(session.id, challengeId, optionId);
  res.status(201).json({ completed: await awardCompletion(session.id) });
}

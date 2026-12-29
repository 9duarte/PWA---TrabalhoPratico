/** Avaliação da visita: o visitante responde uma vez; a gestão consulta. */
import type { Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';
import { inPeriod, periodFields } from '../services/period.js';
import { findVisitor } from '../services/visitor.js';
import { currentOrNew } from './visit.controller.js';

// Sem a sessão: a gestão não precisa de saber de que visita veio
const surveyFields = {
  id: true,
  overall: true,
  clarity: true,
  comment: true,
  createdAt: true,
} satisfies Prisma.SurveySelect;

const rating = z.number().int().min(1).max(5);
const surveySchema = z.object({
  overall: rating,
  clarity: rating,
  comment: z.string().trim().max(1000).default(''),
});

const listSchema = z.object({
  search: z.string().trim().max(100).default(''),
  overall: z.coerce.number().int().min(1).max(5).optional(),
  ...periodFields,
  sort: z.enum(['createdAt', 'overall', 'clarity']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

/** A avaliação da visita em curso, ou null se ainda não foi feita. */
export async function getVisitSurvey(req: Request, res: Response) {
  const session = await findVisitor(req);
  const survey =
    session &&
    (await prisma.survey.findUnique({ where: { sessionId: session.id }, select: surveyFields }));
  res.json({ survey });
}

export async function submitSurvey(req: Request, res: Response) {
  const { comment, ...ratings } = surveySchema.parse(req.body);
  const session = await currentOrNew(req, res);
  try {
    const survey = await prisma.survey.create({
      data: { ...ratings, comment: comment || null, sessionId: session.id },
      select: surveyFields,
    });
    res.status(201).json({ survey });
  } catch (err) {
    // É a base de dados que garante uma por sessão, mesmo com dois envios ao mesmo tempo
    if ((err as { code?: unknown }).code === 'P2002')
      throw new HttpError(409, 'Já avaliou esta visita');
    throw err;
  }
}

export async function listSurveys(req: Request, res: Response) {
  const { search, overall, from, to, sort, order, page, pageSize } = listSchema.parse(req.query);
  const where: Prisma.SurveyWhereInput = {
    overall,
    createdAt: inPeriod({ from, to }),
    comment: search ? { contains: search } : undefined,
  };
  const [items, total] = await Promise.all([
    prisma.survey.findMany({
      where,
      select: surveyFields,
      orderBy: [{ [sort]: order }, { id: 'desc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.survey.count({ where }),
  ]);
  res.json({ items, total, page, pageSize });
}

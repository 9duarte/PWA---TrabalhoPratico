/** Modelo de apresentação de um ponto: como se mostra, sem mexer no conteúdo. */
import type { Request, Response } from 'express';
import { z } from 'zod';
import type { SessionUser } from '../middleware/auth.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';
import { assertEditable, optionalSections, sectionKeys } from '../services/points.js';
import { guidePointSelect } from './guide.controller.js';

const id = z.coerce.number().int().positive();

const layoutSchema = z.object({
  layout: z.enum(['HERO', 'SIDE_BY_SIDE']),
  sections: z
    .array(z.object({ key: z.enum(sectionKeys), visible: z.boolean() }))
    .length(sectionKeys.length)
    .refine((list) => new Set(list.map(({ key }) => key)).size === list.length, {
      message: 'Há secções repetidas',
    })
    .refine((list) => list.every(({ key, visible }) => visible || optionalSections.includes(key)), {
      message: 'Só se podem ocultar a galeria, os vídeos e os documentos',
    }),
});

async function findLayout(pointId: number) {
  const point = await prisma.point.findUnique({
    where: { id: pointId },
    select: guidePointSelect,
  });
  if (!point) throw new HttpError(404, 'Ponto não encontrado');
  return point;
}

/** O ponto como o visitante o vê, mesmo em rascunho, para a pré-visualização. */
export async function getLayout(req: Request, res: Response) {
  res.json({ point: await findLayout(id.parse(req.params.id)) });
}

export async function saveLayout(req: Request, res: Response) {
  const pointId = id.parse(req.params.id);
  const data = layoutSchema.parse(req.body);
  const { status } = await findLayout(pointId);
  assertEditable((res.locals.user as SessionUser).role, status);

  // O estado na condição evita alterar um ponto publicado entretanto
  const { count } = await prisma.point.updateMany({ where: { id: pointId, status }, data });
  if (!count) throw new HttpError(409, 'O ponto foi alterado entretanto. Tente novamente');
  res.json({ point: await findLayout(pointId) });
}

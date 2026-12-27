import type { Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';
import type { SessionUser } from '../middleware/auth.js';
import { prisma } from '../models/prisma.js';
import { deletePoint } from '../services/deletion.js';
import { HttpError } from '../services/errors.js';
import {
  assertEditable,
  assertRoomAvailable,
  defaultSections,
  generateCode,
  setPointStatus,
} from '../services/points.js';

export const pointCategories = [
  'PAINTING',
  'SCULPTURE',
  'HISTORY',
  'ARCHAEOLOGY',
  'CERAMICS',
  'CONTEMPORARY_ART',
] as const;

const id = z.coerce.number().int().positive();

const listSchema = z.object({
  search: z.string().trim().max(100).default(''),
  roomId: id.optional(),
  category: z.enum(pointCategories).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  sort: z.enum(['title', 'code', 'id']).default('title'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

// O código e o estado não se escolhem aqui: o Zod descarta-os
const pointSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().min(1).max(5000),
  category: z.enum(pointCategories),
  roomId: id,
});

const withRoom = { room: { select: { id: true, name: true, status: true } } };

export async function listPoints(req: Request, res: Response) {
  const { search, roomId, category, status, sort, order, page, pageSize } = listSchema.parse(
    req.query,
  );
  const where: Prisma.PointWhereInput = {
    roomId,
    category,
    // Os arquivados só aparecem quando se pedem
    status: status ?? { not: 'ARCHIVED' },
    OR: search ? [{ title: { contains: search } }, { code: { contains: search } }] : undefined,
  };
  const [items, total] = await Promise.all([
    prisma.point.findMany({
      where,
      include: withRoom,
      orderBy: { [sort]: order },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.point.count({ where }),
  ]);
  res.json({ items, total, page, pageSize });
}

/** Salas onde se podem colocar pontos, para o formulário e os filtros. */
export async function listPointRooms(_req: Request, res: Response) {
  const rooms = await prisma.room.findMany({
    where: { status: { not: 'ARCHIVED' } },
    select: { id: true, name: true, status: true },
    orderBy: { name: 'asc' },
  });
  res.json({ rooms });
}

async function findPoint(pointId: number) {
  const point = await prisma.point.findUnique({ where: { id: pointId }, include: withRoom });
  if (!point) throw new HttpError(404, 'Ponto não encontrado');
  return point;
}

export async function getPoint(req: Request, res: Response) {
  res.json({ point: await findPoint(id.parse(req.params.id)) });
}

export async function createPoint(req: Request, res: Response) {
  const data = pointSchema.parse(req.body);
  await assertRoomAvailable(data.roomId);
  // Um código repetido é quase impossível (31^6); se acontecer, o índice único recusa
  const point = await prisma.point.create({
    data: { ...data, code: generateCode(), sections: defaultSections },
    include: withRoom,
  });
  res.status(201).json({ point });
}

export async function updatePoint(req: Request, res: Response) {
  const pointId = id.parse(req.params.id);
  const data = pointSchema.parse(req.body);
  const { role } = res.locals.user as SessionUser;
  const { status } = await findPoint(pointId);
  assertEditable(role, status);
  await assertRoomAvailable(data.roomId);

  // O estado na condição evita editar um ponto publicado entretanto
  const { count } = await prisma.point.updateMany({ where: { id: pointId, status }, data });
  if (!count) throw new HttpError(409, 'O ponto foi alterado entretanto. Tente novamente');
  res.json({ point: await findPoint(pointId) });
}

export async function changePointStatus(req: Request, res: Response) {
  const pointId = id.parse(req.params.id);
  const { status } = z.object({ status: z.enum(['DRAFT', 'PUBLISHED']) }).parse(req.body);
  const { hiddenTrails } = await setPointStatus(pointId, status);
  const point = await findPoint(pointId);

  const warnings = hiddenTrails.map(
    (name) => `O percurso "${name}" ficou sem pontos publicados e passou a rascunho`,
  );
  if (status === 'PUBLISHED' && point.room.status !== 'PUBLISHED') {
    warnings.push('A sala não está publicada: os visitantes ainda não veem este ponto');
  }
  res.json({ point, warnings });
}

export async function removePoint(req: Request, res: Response) {
  res.json({ result: await deletePoint(id.parse(req.params.id)) });
}

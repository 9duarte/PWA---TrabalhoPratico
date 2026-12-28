import type { Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';
import type { SessionUser } from '../middleware/auth.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';
import { deleteRoom, editRoom, setRoomStatus } from '../services/rooms.js';

const id = z.coerce.number().int().positive();

const listSchema = z.object({
  search: z.string().trim().max(100).default(''),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  sort: z.enum(['name', 'status', 'id']).default('name'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

// O estado não se escolhe aqui: o Zod descarta-o
const roomSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().min(1).max(5000),
});

const withPointCount = { _count: { select: { points: true } } };

async function findRoom(roomId: number) {
  const room = await prisma.room.findUnique({ where: { id: roomId }, include: withPointCount });
  if (!room) throw new HttpError(404, 'Sala não encontrada');
  return room;
}

export async function listRooms(req: Request, res: Response) {
  const { search, status, sort, order, page, pageSize } = listSchema.parse(req.query);
  const where: Prisma.RoomWhereInput = {
    status,
    OR: search
      ? [{ name: { contains: search } }, { description: { contains: search } }]
      : undefined,
  };
  const [items, total] = await Promise.all([
    prisma.room.findMany({
      where,
      include: withPointCount,
      // O id desempata, para a mesma sala não aparecer em duas páginas
      orderBy: [{ [sort]: order }, { id: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.room.count({ where }),
  ]);
  res.json({ items, total, page, pageSize });
}

export async function getRoom(req: Request, res: Response) {
  res.json({ room: await findRoom(id.parse(req.params.id)) });
}

export async function createRoom(req: Request, res: Response) {
  const room = await prisma.room.create({
    data: roomSchema.parse(req.body),
    include: withPointCount,
  });
  res.status(201).json({ room });
}

export async function updateRoom(req: Request, res: Response) {
  const roomId = id.parse(req.params.id);
  const { role } = res.locals.user as SessionUser;
  await editRoom(roomId, role, roomSchema.parse(req.body));
  res.json({ room: await findRoom(roomId) });
}

export async function changeRoomStatus(req: Request, res: Response) {
  const roomId = id.parse(req.params.id);
  const { status } = z.object({ status: z.enum(['DRAFT', 'PUBLISHED']) }).parse(req.body);
  const { hiddenTrails } = await setRoomStatus(roomId, status);
  const warnings = hiddenTrails.map(
    (name) => `O percurso "${name}" ficou sem pontos visíveis e passou a rascunho`,
  );
  res.json({ room: await findRoom(roomId), warnings });
}

export async function removeRoom(req: Request, res: Response) {
  await deleteRoom(id.parse(req.params.id));
  res.json({ result: 'deleted' });
}

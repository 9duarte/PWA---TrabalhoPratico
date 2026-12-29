/** Salas e percursos do guia: só o que está publicado, com os pontos que os visitantes veem. */
import type { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';
import { trailProgress } from '../services/progress.js';
import { visiblePoint } from '../services/rooms.js';
import { findVisitor } from '../services/visitor.js';
import { guidePointSummary } from './guide.controller.js';

const id = z.coerce.number().int().positive();
const searchSchema = z.object({ search: z.string().trim().max(100).default('') });

/** Procura o texto no nome ou na descrição. */
function matches(query: unknown) {
  const { search } = searchSchema.parse(query);
  if (!search) return {};
  return { OR: [{ name: { contains: search } }, { description: { contains: search } }] };
}

const visibleCount = <T>(where: T) => ({ select: { points: { where } } });

export async function listGuideRooms(req: Request, res: Response) {
  const rooms = await prisma.room.findMany({
    where: { status: 'PUBLISHED', ...matches(req.query) },
    select: { id: true, name: true, description: true, _count: visibleCount(visiblePoint) },
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
  });
  res.json({ rooms: rooms.map(({ _count, ...room }) => ({ ...room, pointCount: _count.points })) });
}

export async function getGuideRoom(req: Request, res: Response) {
  const room = await prisma.room.findFirst({
    where: { id: id.parse(req.params.id), status: 'PUBLISHED' },
    select: {
      id: true,
      name: true,
      description: true,
      points: { where: visiblePoint, select: guidePointSummary, orderBy: { title: 'asc' } },
    },
  });
  if (!room) throw new HttpError(404, 'Sala não encontrada');
  res.json({ room });
}

export async function listGuideTrails(req: Request, res: Response) {
  const trails = await prisma.trail.findMany({
    where: { status: 'PUBLISHED', ...matches(req.query) },
    select: {
      id: true,
      name: true,
      description: true,
      durationMinutes: true,
      _count: visibleCount({ point: visiblePoint }),
    },
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
  });
  res.json({
    trails: trails.map(({ _count, ...trail }) => ({ ...trail, pointCount: _count.points })),
  });
}

/** O percurso com os pontos por ordem e, se houver uma visita em curso, o progresso nele. */
export async function getGuideTrail(req: Request, res: Response) {
  const trailId = id.parse(req.params.id);
  const trail = await prisma.trail.findFirst({
    where: { id: trailId, status: 'PUBLISHED' },
    select: {
      id: true,
      name: true,
      description: true,
      durationMinutes: true,
      points: {
        where: { point: visiblePoint },
        orderBy: { position: 'asc' },
        select: { point: { select: guidePointSummary } },
      },
    },
  });
  if (!trail) throw new HttpError(404, 'Percurso não encontrado');

  const visitor = await findVisitor(req);
  const progress = visitor && (await trailProgress(visitor.id, trailId));
  const visited = new Set(progress?.points.filter((p) => p.visited).map((p) => p.id));
  res.json({
    trail: {
      ...trail,
      points: trail.points.map(({ point }) => ({ ...point, visited: visited.has(point.id) })),
    },
    active: visitor?.activeTrailId === trailId,
    progress: progress && { done: progress.done, total: progress.total },
  });
}

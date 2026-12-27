import type { Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';
import type { SessionUser } from '../middleware/auth.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';
import { createTrail, deleteTrail, editTrail, setTrailStatus } from '../services/trails.js';

const id = z.coerce.number().int().positive();

const listSchema = z.object({
  search: z.string().trim().max(100).default(''),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  sort: z.enum(['name', 'durationMinutes', 'status', 'id']).default('name'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

// O estado não se escolhe aqui: o Zod descarta-o
const trailSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().min(1).max(5000),
  durationMinutes: z.coerce.number().int().min(1).max(600),
  pointIds: z
    .array(z.number().int().positive())
    .max(100)
    .refine((ids) => new Set(ids).size === ids.length, 'Há pontos repetidos'),
});

const pointSummary = {
  id: true,
  code: true,
  title: true,
  status: true,
  room: { select: { name: true, status: true } },
} as const;

const withPoints = {
  points: { orderBy: { position: 'asc' }, select: { point: { select: pointSummary } } },
} satisfies Prisma.TrailInclude;

type TrailRow = Prisma.TrailGetPayload<{ include: typeof withPoints }>;

/** Devolve os pontos diretamente, já por ordem, sem a tabela de ligação. */
const present = ({ points, ...trail }: TrailRow) => ({
  ...trail,
  points: points.map(({ point }) => point),
});

async function findTrail(trailId: number) {
  const trail = await prisma.trail.findUnique({ where: { id: trailId }, include: withPoints });
  if (!trail) throw new HttpError(404, 'Percurso não encontrado');
  return present(trail);
}

export async function listTrails(req: Request, res: Response) {
  const { search, status, sort, order, page, pageSize } = listSchema.parse(req.query);
  const where: Prisma.TrailWhereInput = {
    // Os arquivados só aparecem quando se pedem
    status: status ?? { not: 'ARCHIVED' },
    OR: search
      ? [{ name: { contains: search } }, { description: { contains: search } }]
      : undefined,
  };
  const [trails, total] = await Promise.all([
    prisma.trail.findMany({
      where,
      include: withPoints,
      // O id desempata, para o mesmo percurso não aparecer em duas páginas
      orderBy: [{ [sort]: order }, { id: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.trail.count({ where }),
  ]);
  res.json({ items: trails.map(present), total, page, pageSize });
}

/** Pontos que se podem juntar a um percurso, para o formulário. */
export async function listTrailPoints(_req: Request, res: Response) {
  const points = await prisma.point.findMany({
    where: { status: { not: 'ARCHIVED' } },
    select: pointSummary,
    orderBy: { title: 'asc' },
  });
  res.json({ points });
}

export async function getTrail(req: Request, res: Response) {
  res.json({ trail: await findTrail(id.parse(req.params.id)) });
}

export async function addTrail(req: Request, res: Response) {
  const trailId = await createTrail(trailSchema.parse(req.body));
  res.status(201).json({ trail: await findTrail(trailId), warnings: [] });
}

export async function updateTrail(req: Request, res: Response) {
  const trailId = id.parse(req.params.id);
  const { role } = res.locals.user as SessionUser;
  const { hidden } = await editTrail(trailId, role, trailSchema.parse(req.body));
  const warnings = hidden ? ['O percurso ficou sem pontos visíveis e passou a rascunho'] : [];
  res.json({ trail: await findTrail(trailId), warnings });
}

export async function changeTrailStatus(req: Request, res: Response) {
  const trailId = id.parse(req.params.id);
  const { status } = z.object({ status: z.enum(['DRAFT', 'PUBLISHED']) }).parse(req.body);
  await setTrailStatus(trailId, status);
  res.json({ trail: await findTrail(trailId), warnings: [] });
}

export async function removeTrail(req: Request, res: Response) {
  res.json({ result: await deleteTrail(id.parse(req.params.id)) });
}

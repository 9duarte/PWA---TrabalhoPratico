import type { Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';
import { publicUser, userFields } from '../services/userFields.js';

export const idParam = z.coerce.number().int().positive();

const listSchema = z.object({
  search: z.string().trim().max(100).default(''),
  role: userFields.role.optional(),
  status: z.enum(['PENDING', 'ACTIVE', 'INACTIVE']).optional(),
  sort: z.enum(['name', 'username', 'createdAt']).default('name'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

export async function listUsers(req: Request, res: Response) {
  const { search, role, status, sort, order, page, pageSize } = listSchema.parse(req.query);
  const where: Prisma.UserWhereInput = {
    role,
    // Sem filtro de estado, os pedidos por aprovar não são funcionários
    status: status ?? { not: 'PENDING' },
    OR: search
      ? [
          { name: { contains: search } },
          { username: { contains: search } },
          { email: { contains: search } },
        ]
      : undefined,
  };
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: publicUser,
      orderBy: { [sort]: order },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);
  res.json({ items, total, page, pageSize });
}

const notPending = () => new HttpError(404, 'Pedido de acesso não encontrado');

/** Aprova um pedido e atribui o perfil. */
export async function approveUser(req: Request, res: Response) {
  const id = idParam.parse(req.params.id);
  const { role } = z.object({ role: userFields.role }).parse(req.body);
  // A condição no estado impede aprovar duas vezes ou mudar contas já existentes
  const { count } = await prisma.user.updateMany({
    where: { id, status: 'PENDING' },
    data: { role, status: 'ACTIVE' },
  });
  if (!count) throw notPending();
  res.status(204).end();
}

/** Rejeita um pedido. Só um pedido pode ser apagado: uma conta apenas se desativa. */
export async function rejectUser(req: Request, res: Response) {
  const id = idParam.parse(req.params.id);
  const { count } = await prisma.user.deleteMany({ where: { id, status: 'PENDING' } });
  if (!count) throw notPending();
  res.status(204).end();
}

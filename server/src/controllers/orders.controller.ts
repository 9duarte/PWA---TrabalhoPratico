import type { Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { advanceOrder, createOrder, orderFields, presentOrder } from '../services/orders.js';
import { inPeriod, periodFields } from '../services/period.js';
import { findVisitor } from '../services/visitor.js';
import { currentOrNew } from './visit.controller.js';

const positive = z.number().int().positive();

const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(150),
  email: z.string().trim().pipe(z.email().max(190)),
  items: z
    .array(z.object({ id: positive, quantity: positive.max(100_000) }))
    .min(1)
    .max(50)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === items.length,
      'Há produtos repetidos',
    ),
  total: z.number().positive(),
});

/** Finaliza a compra. O pagamento é simulado: a encomenda fica logo confirmada. */
export async function placeOrder(req: Request, res: Response) {
  const data = orderSchema.parse(req.body);
  const session = await currentOrNew(req, res);
  res.status(201).json({ order: presentOrder(await createOrder(session.id, data)) });
}

const listSchema = z.object({
  search: z.string().trim().max(100).default(''),
  status: z.enum(['CONFIRMED', 'READY', 'DELIVERED']).optional(),
  ...periodFields,
  sort: z.enum(['createdAt', 'customerName', 'total', 'status']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

/** Procura no nome e no email ou, se for um número ("128" ou "#128"), também na encomenda. */
function matches(search: string): Prisma.OrderWhereInput['OR'] {
  if (!search) return undefined;
  const number = /^#?(\d{1,9})$/.exec(search)?.[1];
  return [
    { customerName: { contains: search } },
    { email: { contains: search } },
    ...(number ? [{ id: Number(number) }] : []),
  ];
}

export async function listOrders(req: Request, res: Response) {
  const { search, status, from, to, sort, order, page, pageSize } = listSchema.parse(req.query);
  const where: Prisma.OrderWhereInput = {
    status,
    createdAt: inPeriod({ from, to }),
    OR: matches(search),
  };
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      select: orderFields,
      orderBy: [{ [sort]: order }, { id: 'desc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.order.count({ where }),
  ]);
  res.json({ items: orders.map(presentOrder), total, page, pageSize });
}

export async function changeOrderStatus(req: Request, res: Response) {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  const { status } = z.object({ status: z.enum(['READY', 'DELIVERED']) }).parse(req.body);
  res.json({ order: await advanceOrder(id, status) });
}

/** As encomendas da visita em curso. */
export async function listVisitOrders(req: Request, res: Response) {
  const session = await findVisitor(req);
  const orders = session
    ? await prisma.order.findMany({
        where: { sessionId: session.id },
        select: orderFields,
        orderBy: { id: 'desc' },
      })
    : [];
  res.json({ orders: orders.map(presentOrder) });
}

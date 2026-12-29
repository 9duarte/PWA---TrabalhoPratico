import type { Request, Response } from 'express';
import { z } from 'zod';
import { createOrder, presentOrder } from '../services/orders.js';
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

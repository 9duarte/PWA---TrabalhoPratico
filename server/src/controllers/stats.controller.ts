import type { Request, Response } from 'express';
import { z } from 'zod';
import { getStats } from '../services/stats.js';
import { HttpError } from '../services/errors.js';

const querySchema = z.object({
  from: z.iso.date(),
  to: z.iso.date(),
  group: z.enum(['day', 'week', 'month']).default('day'),
});

export async function showStats(req: Request, res: Response) {
  const { from, to, group } = querySchema.parse(req.query);
  // AAAA-MM-DD: a ordem alfabética é a das datas
  if (from > to) throw new HttpError(400, 'A data inicial é depois da final');
  res.json(await getStats(from, to, group));
}

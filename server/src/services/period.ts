/** Filtro por datas (de/até, ambas incluídas) comum às listagens do backoffice. */
import { z } from 'zod';

export const periodFields = { from: z.iso.date().optional(), to: z.iso.date().optional() };

/** Condição para um campo de data. Os dias começam à meia-noite na hora do servidor. */
export function inPeriod({ from, to }: { from?: string; to?: string }) {
  if (!from && !to) return undefined;
  // O dia final conta por inteiro: vai até antes da meia-noite do dia seguinte
  const end = to ? new Date(`${to}T00:00:00`) : undefined;
  end?.setDate(end.getDate() + 1);
  return { gte: from ? new Date(`${from}T00:00:00`) : undefined, lt: end };
}

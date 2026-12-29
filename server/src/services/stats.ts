/** Números do dashboard, sempre dentro de um período. */
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';
import { inPeriod } from './period.js';

export type Group = 'day' | 'week' | 'month';

/** Mais barras do que isto não se conseguem ler no gráfico. */
const MAX_INTERVALS = 100;

/** AAAA-MM-DD na hora local; o toISOString() daria o dia em UTC. */
function toDay(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Primeiro dia do intervalo a que a data pertence; as semanas começam à segunda-feira. */
function startOf(date: Date, group: Group) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (group === 'week') start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  if (group === 'month') start.setDate(1);
  return start;
}

/** Conta as datas por intervalo, incluindo os intervalos sem nenhuma. */
export function countByInterval(dates: Date[], from: string, to: string, group: Group) {
  const counts = new Map<string, number>();
  const last = new Date(`${to}T00:00:00`);
  for (let start = startOf(new Date(`${from}T00:00:00`), group); start <= last;) {
    counts.set(toDay(start), 0);
    if (counts.size > MAX_INTERVALS) {
      throw new HttpError(400, 'Período demasiado longo. Agrupe por semana ou por mês');
    }
    if (group === 'month') start.setMonth(start.getMonth() + 1);
    else start.setDate(start.getDate() + (group === 'week' ? 7 : 1));
  }
  for (const date of dates) {
    const key = toDay(startOf(date, group));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].map(([start, count]) => ({ start, count }));
}

export async function getStats(from: string, to: string, group: Group) {
  // Antes das consultas, para um período inválido não chegar à base de dados
  countByInterval([], from, to, group);
  const period = inPeriod({ from, to });
  const createdAt = { createdAt: period };

  const [sessions, pointViews, answers, completions, orders, surveys] = await Promise.all([
    prisma.visitorSession.findMany({ where: createdAt, select: { createdAt: true } }),
    prisma.visit.count({ where: createdAt }),
    prisma.answer.count({ where: createdAt }),
    prisma.trailCompletion.count({ where: { completedAt: period } }),
    prisma.order.aggregate({ where: createdAt, _count: true, _sum: { total: true } }),
    prisma.survey.aggregate({
      where: createdAt,
      _count: true,
      _avg: { overall: true, clarity: true },
    }),
  ]);

  return {
    totals: {
      visits: sessions.length,
      pointViews,
      answers,
      completions,
      orders: orders._count,
      sales: Number(orders._sum.total ?? 0),
    },
    /** As médias são null sem avaliações: não é o mesmo que zero. */
    satisfaction: { count: surveys._count, ...surveys._avg },
    visits: countByInterval(
      sessions.map((session) => session.createdAt),
      from,
      to,
      group,
    ),
  };
}

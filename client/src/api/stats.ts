export type Group = 'day' | 'week' | 'month';

export const groupNames: Record<Group, string> = {
  day: 'Por dia',
  week: 'Por semana',
  month: 'Por mês',
};

export interface Stats {
  totals: {
    visits: number;
    pointViews: number;
    answers: number;
    completions: number;
    orders: number;
    sales: number;
  };
  /** As médias são null quando não há avaliações. */
  satisfaction: { count: number; overall: number | null; clarity: number | null };
  /** Uma entrada por intervalo; start é o primeiro dia (AAAA-MM-DD). */
  visits: { start: string; count: number }[];
}

import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  visitorSession: { findMany: vi.fn() },
  visit: { count: vi.fn() },
  answer: { count: vi.fn() },
  trailCompletion: { count: vi.fn() },
  order: { aggregate: vi.fn() },
  survey: { aggregate: vi.fn() },
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');
const { countByInterval } = await import('../src/services/stats.js');

const get = async (query: string) =>
  request(app)
    .get(`/api/stats?${query}`)
    .set('Cookie', await sessionCookie());

beforeEach(() => {
  vi.resetAllMocks();
  db.user.findUnique.mockResolvedValue(account('MANAGER'));
  db.visitorSession.findMany.mockResolvedValue([{ createdAt: new Date(2027, 0, 2, 23, 59) }]);
  db.visit.count.mockResolvedValue(5);
  db.answer.count.mockResolvedValue(3);
  db.trailCompletion.count.mockResolvedValue(1);
  db.order.aggregate.mockResolvedValue({ _count: 2, _sum: { total: '39.80' } });
  db.survey.aggregate.mockResolvedValue({ _count: 2, _avg: { overall: 4.5, clarity: 4 } });
});

describe('dashboard', () => {
  it('é só para Administrador e Gestor', async () => {
    db.user.findUnique.mockResolvedValue(account('STAFF'));
    expect((await get('from=2027-01-01&to=2027-01-03')).status).toBe(403);
  });

  it('junta os totais, as médias e as visitas por dia', async () => {
    const { body } = await get('from=2027-01-01&to=2027-01-03');
    expect(body).toEqual({
      totals: { visits: 1, pointViews: 5, answers: 3, completions: 1, orders: 2, sales: 39.8 },
      satisfaction: { count: 2, overall: 4.5, clarity: 4 },
      visits: [
        { start: '2027-01-01', count: 0 },
        { start: '2027-01-02', count: 1 },
        { start: '2027-01-03', count: 0 },
      ],
    });
    // Todos os números são do mesmo período
    const period = { gte: new Date(2027, 0, 1), lt: new Date(2027, 0, 4) };
    for (const query of [db.visitorSession.findMany, db.visit.count, db.order.aggregate]) {
      expect(query.mock.calls[0]![0].where).toEqual({ createdAt: period });
    }
    expect(db.trailCompletion.count.mock.calls[0]![0].where).toEqual({ completedAt: period });
  });

  it('sem dados devolve zero vendas e médias a null', async () => {
    db.order.aggregate.mockResolvedValue({ _count: 0, _sum: { total: null } });
    db.survey.aggregate.mockResolvedValue({ _count: 0, _avg: { overall: null, clarity: null } });
    const { body } = await get('from=2027-01-01&to=2027-01-03');
    expect(body.totals.sales).toBe(0);
    expect(body.satisfaction.overall).toBeNull();
  });

  it.each([
    'from=2027-01-01',
    'from=2027-01-03&to=2027-01-01',
    'from=2025-01-01&to=2027-01-01&group=day',
    'from=0001-01-01&to=9999-12-31&group=month',
  ])('recusa %s sem consultar os dados', async (query) => {
    expect((await get(query)).status).toBe(400);
    expect(db.visitorSession.findMany).not.toHaveBeenCalled();
  });
});

describe('agrupar por intervalo', () => {
  it('as semanas começam à segunda, mesmo na passagem do ano', () => {
    const dates = [new Date(2026, 11, 31), new Date(2027, 0, 3, 12), new Date(2027, 0, 4)];
    expect(countByInterval(dates, '2026-12-30', '2027-01-05', 'week')).toEqual([
      { start: '2026-12-28', count: 2 },
      { start: '2027-01-04', count: 1 },
    ]);
  });

  it('por mês, a começar a dia 31, não salta fevereiro', () => {
    const months = countByInterval([], '2027-01-31', '2027-03-01', 'month');
    expect(months.map((month) => month.start)).toEqual(['2027-01-01', '2027-02-01', '2027-03-01']);
  });

  it('a mudança da hora não repete nem salta dias', () => {
    const days = countByInterval([], '2027-03-27', '2027-03-30', 'day');
    expect(days.map((day) => day.start.slice(-2))).toEqual(['27', '28', '29', '30']);
  });
});

import request from 'supertest';
import { beforeEach, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  order: { findMany: vi.fn() },
  visitorSession: { create: vi.fn(), findUnique: vi.fn(), findUniqueOrThrow: vi.fn() },
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');
const session = (duration: number) => ({ id: 'abc', expiresAt: new Date(Date.now() + duration) });
const list = (cookie = '') => request(app).get('/api/visit/orders').set('Cookie', cookie);
let cookie: string;

beforeEach(async () => {
  vi.resetAllMocks();
  db.visitorSession.create.mockResolvedValue(session(60_000));
  db.visitorSession.findUnique.mockResolvedValue(session(60_000));
  db.visitorSession.findUniqueOrThrow.mockResolvedValue({ activeTrailId: null, answers: [] });
  db.order.findMany.mockResolvedValue([
    { id: 7, total: '19.90', items: [{ id: 1, unitPrice: '19.90' }] },
  ]);
  cookie = (await request(app).post('/api/visit')).headers['set-cookie']![0]!;
});

it('o visitante só vê as encomendas da sua sessão', async () => {
  const { body } = await list(cookie);
  expect(body.orders).toEqual([{ id: 7, total: 19.9, items: [{ id: 1, unitPrice: 19.9 }] }]);
  expect(db.order.findMany.mock.calls[0]![0].where).toEqual({ sessionId: 'abc' });
});

it('sem visita, ou com a visita expirada, não mostra nenhuma', async () => {
  expect((await list()).body).toEqual({ orders: [] });
  db.visitorSession.findUnique.mockResolvedValue(session(-1));
  expect((await list(cookie)).body).toEqual({ orders: [] });
  expect(db.order.findMany).not.toHaveBeenCalled();
});

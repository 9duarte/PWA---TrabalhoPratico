import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  order: { findMany: vi.fn(), count: vi.fn(), updateMany: vi.fn(), findUnique: vi.fn() },
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

let order: { id: number; status: string; total: string; items: object[] };
let cookie: string;
const list = (query = '') => request(app).get(`/api/orders${query}`).set('Cookie', cookie);
const advance = (status: string) =>
  request(app).patch('/api/orders/7/status').set('Cookie', cookie).send({ status });

beforeEach(async () => {
  vi.resetAllMocks();
  order = { id: 7, status: 'CONFIRMED', total: '19.90', items: [{ id: 1, unitPrice: '19.90' }] };
  db.user.findUnique.mockResolvedValue(account('MANAGER'));
  db.order.findMany.mockImplementation(async () => [order]);
  db.order.count.mockResolvedValue(1);
  db.order.findUnique.mockImplementation(async () => order);
  db.order.updateMany.mockImplementation(async ({ where, data }) => {
    const matches = where.status === order.status;
    if (matches) order.status = data.status;
    return { count: matches ? 1 : 0 };
  });
  cookie = await sessionCookie();
});

describe('encomendas no backoffice', () => {
  it('são só para Administrador e Gestor', async () => {
    expect((await request(app).get('/api/orders')).status).toBe(401);
    db.user.findUnique.mockResolvedValue(account('STAFF'));
    expect((await list()).status).toBe(403);
    expect((await advance('READY')).status).toBe(403);
    expect(order.status).toBe('CONFIRMED');
  });

  it('filtram por estado e datas, das mais recentes para as mais antigas', async () => {
    const res = await list('?status=READY&from=2027-01-01&to=2027-01-31');
    expect(res.body.items[0]).toMatchObject({ total: 19.9, items: [{ unitPrice: 19.9 }] });
    expect(db.order.findMany.mock.calls[0]![0]).toMatchObject({
      where: {
        status: 'READY',
        createdAt: { gte: new Date(2027, 0, 1), lt: new Date(2027, 1, 1) },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });
  });

  it.each([
    ['%237', [{ id: 7 }]],
    ['ana', []],
  ])('a pesquisa por %s procura também no número, se for um', async (search, byNumber) => {
    await list(`?search=${search}`);
    expect(db.order.findMany.mock.calls[0]![0].where.OR.slice(2)).toEqual(byNumber);
  });
});

describe('estado da encomenda', () => {
  it('avança um passo de cada vez', async () => {
    expect((await advance('DELIVERED')).status).toBe(409);
    expect((await advance('READY')).body.order.status).toBe('READY');
    expect((await advance('DELIVERED')).body.order.status).toBe('DELIVERED');
  });

  it('nunca volta atrás nem se repete', async () => {
    order.status = 'DELIVERED';
    expect((await advance('CONFIRMED')).status).toBe(400);
    expect((await advance('READY')).status).toBe(409);
    expect((await advance('DELIVERED')).status).toBe(409);
    expect(order.status).toBe('DELIVERED');
  });

  it('responde 404 se a encomenda não existir', async () => {
    db.order.updateMany.mockResolvedValue({ count: 0 });
    db.order.findUnique.mockResolvedValue(null);
    expect((await advance('READY')).status).toBe(404);
  });
});

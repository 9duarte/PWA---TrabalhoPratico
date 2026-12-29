import request from 'supertest';
import { beforeEach, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ product: { findMany: vi.fn(), findFirst: vi.fn() } }));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');
const get = (path: string) => request(app).get(`/api/guide/products${path}`);

beforeEach(() => {
  vi.resetAllMocks();
  db.product.findMany.mockResolvedValue([{ id: 3, price: '9.90', stock: 0 }]);
});

it('a loja só lista produtos publicados, incluindo os esgotados', async () => {
  const res = await get('?search=cad&category=BOOKS&status=DRAFT');
  expect(res.body.products).toEqual([{ id: 3, price: 9.9, stock: 0 }]);
  expect(db.product.findMany.mock.calls[0]![0].where).toEqual({
    status: 'PUBLISHED',
    category: 'BOOKS',
    OR: [{ name: { contains: 'cad' } }, { description: { contains: 'cad' } }],
  });
});

it('o carrinho pede só os seus produtos', async () => {
  expect((await get('?ids=3,7')).status).toBe(200);
  expect(db.product.findMany.mock.calls[0]![0].where).toMatchObject({
    status: 'PUBLISHED',
    id: { in: [3, 7] },
  });
  expect((await get('?ids=3,x')).status).toBe(400);
});

it('um produto por publicar responde 404', async () => {
  db.product.findFirst.mockResolvedValue(null);
  expect((await get('/3')).status).toBe(404);
  expect(db.product.findFirst.mock.calls[0]![0].where).toEqual({ id: 3, status: 'PUBLISHED' });
});

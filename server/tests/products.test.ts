import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  product: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    delete: vi.fn(),
  },
  file: { create: vi.fn(), delete: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

const form = {
  name: 'Caderno',
  description: 'Capa dura.',
  category: 'STATIONERY',
  price: 9.9,
  stock: 10,
};
const png = Buffer.from('\x89PNG\r\n\x1a\n....', 'latin1');
let cookie: string;

const as = (role: string) => db.user.findUnique.mockResolvedValue(account(role));
const stored = (product: object) =>
  db.product.findUnique.mockResolvedValue({
    id: 2,
    price: '9.90',
    stock: 10,
    status: 'DRAFT',
    imageId: null,
    _count: { orderItems: 0 },
    ...product,
  });

beforeEach(async () => {
  vi.resetAllMocks();
  as('MANAGER');
  stored({});
  db.product.create.mockResolvedValue({ id: 2, price: '9.90' });
  db.product.updateMany.mockResolvedValue({ count: 1 });
  db.file.create.mockResolvedValue({ id: 8 });
  db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
  cookie = await sessionCookie();
});

const call = (method: 'get' | 'post' | 'put' | 'patch' | 'delete', path = '', body?: object) =>
  request(app)[method](`/api/products${path}`).set('Cookie', cookie).send(body);

describe('produtos', () => {
  it('são só para Administrador e Gestor', async () => {
    expect((await request(app).get('/api/products')).status).toBe(401);
    as('STAFF');
    expect((await call('get')).status).toBe(403);
    expect((await call('post', '', form)).status).toBe(403);
  });

  it('listam com filtros e sem os arquivados, com o preço em número', async () => {
    db.product.findMany.mockResolvedValue([{ id: 2, price: '9.90' }]);
    db.product.count.mockResolvedValue(1);
    const res = await call('get', '?search=cad&category=STATIONERY&sort=price&order=desc');
    expect(res.body.items).toEqual([{ id: 2, price: 9.9 }]);
    expect(db.product.findMany.mock.calls[0]![0]).toMatchObject({
      where: { category: 'STATIONERY', status: { not: 'ARCHIVED' } },
      orderBy: [{ price: 'desc' }, { id: 'asc' }],
    });
  });

  it('nascem sempre em rascunho', async () => {
    expect((await call('post', '', { ...form, status: 'PUBLISHED' })).status).toBe(201);
    expect(db.product.create.mock.calls[0]![0].data).toEqual(form);
  });

  it.each([0.01, 0.29, 19.99, 1234.56])('aceitam o preço %d', async (price) => {
    expect((await call('post', '', { ...form, price })).status).toBe(201);
  });

  it.each([
    { price: 0 },
    { price: -1 },
    { price: 1.005 },
    { stock: -1 },
    { stock: 1.5 },
    { stock: null },
    { category: 'FOOD' },
  ])('recusam %o', async (wrong) => {
    expect((await call('post', '', { ...form, ...wrong })).status).toBe(400);
  });

  it('avisa ao publicar sem stock', async () => {
    stored({ stock: 0 });
    const res = await call('patch', '/2/status', { status: 'PUBLISHED' });
    expect(res.body.warnings).toHaveLength(1);
  });

  it('um arquivado tem de ser recuperado antes de editar', async () => {
    stored({ status: 'ARCHIVED' });
    expect((await call('put', '/2', { ...form, previousStock: 10 })).status).toBe(409);
    expect(db.product.update).not.toHaveBeenCalled();
  });
});

describe('stock ao editar', () => {
  it('não mexe no stock se ele não foi alterado, mesmo com vendas entretanto', async () => {
    stored({ stock: 7 });
    expect((await call('put', '/2', { ...form, previousStock: 10 })).status).toBe(200);
    expect(db.product.update.mock.calls[0]![0].data).not.toHaveProperty('stock');
  });

  it('muda o stock se ainda for o que se estava a ver', async () => {
    await call('put', '/2', { ...form, stock: 30, previousStock: 10 });
    expect(db.product.update.mock.calls[0]![0].data.stock).toBe(30);
  });

  it('recusa mudar o stock se houve vendas entretanto', async () => {
    stored({ stock: 7 });
    const res = await call('put', '/2', { ...form, stock: 30, previousStock: 10 });
    expect(res.status).toBe(409);
    expect(res.body.error).toContain('agora 7');
    expect(db.product.update).not.toHaveBeenCalled();
  });
});

describe('imagem e eliminação', () => {
  it('trocar a imagem apaga a anterior', async () => {
    stored({ imageId: 5 });
    const res = await request(app)
      .put('/api/products/2/image')
      .set('Cookie', cookie)
      .attach('image', png, 'caderno.png');
    expect(res.status).toBe(200);
    expect(db.product.update.mock.calls[0]![0].data).toEqual({ imageId: 8 });
    expect(db.file.delete).toHaveBeenCalledWith({ where: { id: 5 } });
  });

  it('com encomendas é arquivado e mantém a imagem', async () => {
    stored({ imageId: 5, _count: { orderItems: 1 } });
    expect((await call('delete', '/2')).body).toEqual({ result: 'archived' });
    expect(db.product.delete).not.toHaveBeenCalled();
    expect(db.file.delete).not.toHaveBeenCalled();
  });

  it('sem encomendas é apagado com a imagem', async () => {
    stored({ imageId: 5 });
    expect((await call('delete', '/2')).body).toEqual({ result: 'deleted' });
    expect(db.product.delete).toHaveBeenCalledWith({ where: { id: 2 } });
    expect(db.file.delete).toHaveBeenCalledWith({ where: { id: 5 } });
  });
});

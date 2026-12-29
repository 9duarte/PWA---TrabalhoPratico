import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

interface Product {
  id: number;
  name: string;
  price: string;
  stock: number;
  status: string;
}

const db = vi.hoisted(() => ({
  product: { updateMany: vi.fn(), findUnique: vi.fn(), findMany: vi.fn() },
  order: { create: vi.fn() },
  visitorSession: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

let products: Product[];
const customer = { customerName: 'Ana Silva', email: 'ana@example.com' };
const buy = (items: object[], total: number, extra = {}) =>
  request(app)
    .post('/api/visit/orders')
    .send({ ...customer, items, total, ...extra });

beforeEach(() => {
  vi.resetAllMocks();
  products = [
    { id: 1, name: 'Livro', price: '19.90', stock: 3, status: 'PUBLISHED' },
    { id: 2, name: 'Lápis', price: '0.10', stock: 50, status: 'PUBLISHED' },
  ];
  db.visitorSession.create.mockResolvedValue({ id: 'abc' });
  // Imita o UPDATE da base de dados: verifica a condição e desconta num só passo
  db.product.updateMany.mockImplementation(async ({ where, data }) => {
    const found = products.find(
      (p) => p.id === where.id && p.status === where.status && p.stock >= where.stock.gte,
    );
    if (found) found.stock -= data.stock.decrement;
    return { count: found ? 1 : 0 };
  });
  db.product.findUnique.mockImplementation(async ({ where }) =>
    products.find((p) => p.id === where.id),
  );
  db.product.findMany.mockImplementation(async () => products);
  db.order.create.mockImplementation(async ({ data }) => ({
    ...data,
    id: 128,
    items: data.items.create,
  }));
  db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
});

describe('finalizar uma encomenda', () => {
  it('desconta o stock e copia o nome e o preço', async () => {
    // Três lápis a 0,10: em vírgula flutuante daria 0,30000000000000004
    const res = await buy(
      [
        { id: 2, quantity: 3 },
        { id: 1, quantity: 1 },
      ],
      20.2,
    );
    expect(res.status).toBe(201);
    expect(res.body.order).toMatchObject({ id: 128, total: 20.2 });
    expect(products.map((p) => p.stock)).toEqual([2, 47]);
    const { data } = db.order.create.mock.calls[0]![0];
    expect(data).toMatchObject({ ...customer, sessionId: 'abc' });
    expect(data.items.create[0]).toEqual({
      productId: 1,
      name: 'Livro',
      unitPrice: '19.90',
      quantity: 1,
    });
  });

  it('duas compras em simultâneo da última unidade: só uma é aceite', async () => {
    products[0]!.stock = 1;
    const results = await Promise.all([
      buy([{ id: 1, quantity: 1 }], 19.9),
      buy([{ id: 1, quantity: 1 }], 19.9),
    ]);
    expect(results.map((res) => res.status).sort()).toEqual([201, 409]);
    expect(products[0]!.stock).toBe(0);
    expect(db.order.create).toHaveBeenCalledOnce();
  });

  it('diz quanto stock há quando não chega', async () => {
    const res = await buy([{ id: 1, quantity: 4 }], 79.6);
    expect(res.status).toBe(409);
    expect(res.body.error).toContain('"Livro": só há 3');
    expect(db.order.create).not.toHaveBeenCalled();
  });

  it('não vende produtos fora da loja', async () => {
    products[0]!.status = 'ARCHIVED';
    const res = await buy([{ id: 1, quantity: 1 }], 19.9);
    expect(res.status).toBe(409);
    expect(res.body.error).toContain('já não está à venda');
  });

  it('se o preço mudou, avisa em vez de cobrar outro valor', async () => {
    products[0]!.price = '25.00';
    const res = await buy([{ id: 1, quantity: 1 }], 19.9);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/25,00/);
    expect(db.order.create).not.toHaveBeenCalled();
  });

  it.each([
    { items: [] },
    { items: [{ id: 1, quantity: 0 }] },
    { items: [{ id: 1, quantity: -2 }] },
    {
      items: [
        { id: 1, quantity: 1 },
        { id: 1, quantity: 1 },
      ],
    },
    { email: 'ana' },
    { customerName: ' ' },
  ])('recusa %o', async (wrong) => {
    expect((await buy([{ id: 1, quantity: 1 }], 19.9, wrong)).status).toBe(400);
    expect(db.$transaction).not.toHaveBeenCalled();
  });
});

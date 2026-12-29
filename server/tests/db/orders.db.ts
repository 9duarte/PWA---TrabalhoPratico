/**
 * Compras em simultâneo na base de dados a sério: é o MySQL que garante o stock, e isso não se
 * prova com uma base de dados simulada. Cria os seus próprios dados e apaga-os no fim.
 */
import request from 'supertest';
import { afterAll, beforeEach, expect, it } from 'vitest';
import { app } from '../../src/app.js';
import { prisma } from '../../src/models/prisma.js';

const BUYERS = 10;
const email = `teste-${Date.now()}@example.com`;
const created: number[] = [];
let ids: number[];

async function addProduct(stock: number) {
  const product = await prisma.product.create({
    data: {
      name: 'Produto de teste',
      description: 'Criado pelos testes.',
      category: 'OTHER',
      price: 10,
      stock,
      status: 'PUBLISHED',
    },
  });
  created.push(product.id);
  return product.id;
}

const buy = (items: { id: number; quantity: number }[], total: number) =>
  request(app).post('/api/visit/orders').send({ customerName: 'Teste', email, items, total });
const stocks = async () =>
  (await prisma.product.findMany({ where: { id: { in: ids } }, orderBy: { id: 'asc' } })).map(
    (product) => product.stock,
  );
const countOrders = () =>
  prisma.order.count({ where: { items: { some: { productId: { in: ids } } } } });

beforeEach(async () => {
  ids = [await addProduct(3), await addProduct(100)];
});

afterAll(async () => {
  const orders = await prisma.order.findMany({ where: { email }, select: { sessionId: true } });
  // As linhas das encomendas saem em cascata
  await prisma.order.deleteMany({ where: { email } });
  await prisma.visitorSession.deleteMany({
    where: { id: { in: orders.map((order) => order.sessionId) } },
  });
  await prisma.product.deleteMany({ where: { id: { in: created } } });
  await prisma.$disconnect();
});

it('com 3 em stock e 10 compras ao mesmo tempo, vende exatamente 3', async () => {
  const results = await Promise.all(
    Array.from({ length: BUYERS }, () => buy([{ id: ids[0]!, quantity: 1 }], 10)),
  );
  const statuses = results.map((res) => res.status);
  expect(statuses.filter((status) => status === 201)).toHaveLength(3);
  expect(statuses.filter((status) => status === 409)).toHaveLength(BUYERS - 3);
  expect(await stocks()).toEqual([0, 100]);
  expect(await countOrders()).toBe(3);
});

it('os mesmos produtos por ordens diferentes não se bloqueiam', async () => {
  const [a, b] = ids.map((id) => ({ id, quantity: 1 })) as [
    { id: number; quantity: number },
    { id: number; quantity: number },
  ];
  const results = await Promise.all([buy([a, b], 20), buy([b, a], 20), buy([a, b], 20)]);
  expect(results.map((res) => res.status)).toEqual([201, 201, 201]);
  expect(await stocks()).toEqual([0, 97]);
});

it('se faltar um produto ou o total estiver errado, não desconta nada', async () => {
  const [a, b] = ids as [number, number];
  const missing = await buy(
    [
      { id: a, quantity: 1 },
      { id: b, quantity: 101 },
    ],
    1020,
  );
  const wrongTotal = await buy([{ id: a, quantity: 1 }], 1);
  expect([missing.status, wrongTotal.status]).toEqual([409, 409]);
  expect(await stocks()).toEqual([3, 100]);
  expect(await countOrders()).toBe(0);
});

import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { io as connect } from 'socket.io-client';
import request from 'supertest';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  visitorSession: { findUnique: vi.fn(), create: vi.fn(), findUniqueOrThrow: vi.fn() },
  product: { updateMany: vi.fn(), findUnique: vi.fn(), findMany: vi.fn() },
  order: { create: vi.fn(), updateMany: vi.fn(), findUnique: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');
const { initSockets } = await import('../src/sockets/index.js');

const order = { id: 128, total: '19.90', status: 'READY', items: [] };
const session = (id: string) => ({ id, expiresAt: new Date(Date.now() + 60_000) });
const clients: ReturnType<typeof connect>[] = [];
let server: ReturnType<typeof createServer>;
let io: ReturnType<typeof initSockets>;

/** Liga-se ao tempo real e devolve os avisos que for recebendo. */
async function listen(as: 'staff' | 'visitor', cookie: string) {
  const client = connect(`http://localhost:${(server.address() as AddressInfo).port}`, {
    path: '/api/socket.io',
    auth: { as },
    extraHeaders: { Cookie: cookie.split(';')[0]! },
    transports: ['websocket'],
    forceNew: true,
  });
  clients.push(client);
  const toasts: object[] = [];
  client.on('toast', (toast) => toasts.push(toast));
  await new Promise<void>((resolve) => client.on('connect', () => resolve()));
  return toasts;
}

async function visitorCookie(id: string) {
  db.visitorSession.create.mockResolvedValue(session(id));
  return (await request(app).post('/api/visit')).headers['set-cookie']![0]!;
}

const buy = () =>
  request(app)
    .post('/api/visit/orders')
    .send({
      customerName: 'Ana',
      email: 'ana@example.com',
      items: [{ id: 1, quantity: 1 }],
      total: 19.9,
    });

beforeEach(async () => {
  vi.resetAllMocks();
  db.visitorSession.findUnique.mockImplementation(async ({ where }) => session(where.id));
  db.visitorSession.findUniqueOrThrow.mockResolvedValue({ activeTrailId: null, answers: [] });
  db.visitorSession.create.mockResolvedValue(session('nova'));
  db.product.updateMany.mockResolvedValue({ count: 1 });
  db.product.findMany.mockResolvedValue([{ id: 1, name: 'Livro', price: '19.90' }]);
  db.order.create.mockResolvedValue(order);
  db.order.updateMany.mockResolvedValue({ count: 1 });
  db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
  server = createServer(app);
  io = initSockets(server);
  await new Promise<void>((resolve) => server.listen(0, resolve));
});
afterEach(async () => {
  clients.splice(0).forEach((client) => client.close());
  await io.close();
});

it('uma encomenda nova avisa o Gestor, mas não o Utilizador', async () => {
  const cookie = await sessionCookie();
  db.user.findUnique.mockResolvedValue(account('STAFF'));
  const staff = await listen('staff', cookie);
  db.user.findUnique.mockResolvedValue(account('MANAGER'));
  const manager = await listen('staff', cookie);

  expect((await buy()).status).toBe(201);
  await vi.waitFor(() => expect(manager).toHaveLength(1));
  expect(manager[0]).toMatchObject({
    text: expect.stringMatching(/#128 \(19,90\s€\)/),
    to: '/admin/encomendas',
  });

  // Uma compra recusada não avisa ninguém
  db.product.updateMany.mockResolvedValue({ count: 0 });
  expect((await buy()).status).toBe(409);
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(manager).toHaveLength(1);
  expect(staff).toEqual([]);
});

it('uma encomenda pronta avisa só o visitante que a fez', async () => {
  const buyer = await listen('visitor', await visitorCookie('comprador'));
  const other = await listen('visitor', await visitorCookie('outro'));
  db.user.findUnique.mockResolvedValue(account('MANAGER'));
  db.order.findUnique.mockResolvedValue({ ...order, sessionId: 'comprador' });

  const res = await request(app)
    .patch('/api/orders/128/status')
    .set('Cookie', await sessionCookie())
    .send({ status: 'READY' });
  // A sessão do visitante não sai para o backoffice
  expect(res.body.order).not.toHaveProperty('sessionId');
  await vi.waitFor(() => expect(buyer).toHaveLength(1));
  expect(buyer[0]).toMatchObject({ to: '/encomendas' });
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(other).toEqual([]);
});

import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { io as connect } from 'socket.io-client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  visitorSession: { findUnique: vi.fn(), create: vi.fn() },
  conversation: { findUnique: vi.fn(), upsert: vi.fn() },
  message: { create: vi.fn() },
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');
const { initSockets } = await import('../src/sockets/index.js');

beforeEach(() => {
  vi.resetAllMocks();
  db.user.findUnique.mockResolvedValue(account('STAFF'));
  db.conversation.upsert.mockResolvedValue({ id: 3 });
});

describe('chat', () => {
  it('não deixa responder a uma visita terminada', async () => {
    db.conversation.findUnique.mockResolvedValue({
      sessionId: 's',
      session: { expiresAt: new Date(0) },
      messages: [],
    });
    const res = await request(app)
      .post('/api/conversations/3/messages')
      .set('Cookie', await sessionCookie())
      .send({ body: 'Olá' });
    expect(res.status).toBe(409);
    expect(db.message.create).not.toHaveBeenCalled();
  });

  it('só a equipa autenticada recebe os avisos da equipa', async () => {
    const server = createServer(app);
    const io = initSockets(server);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const url = `http://localhost:${(server.address() as AddressInfo).port}`;
    const open = (cookie: string) =>
      connect(url, {
        path: '/api/socket.io',
        auth: { as: 'staff' },
        extraHeaders: { Cookie: cookie },
        transports: ['websocket'],
      });

    const intruder = open('museu_session=falso');
    await expect(
      new Promise((resolve) => intruder.on('connect_error', (e) => resolve(e.message))),
    ).resolves.toBe('Sem sessão');

    const staff = open((await sessionCookie()).split(';')[0]!);
    await new Promise<void>((resolve) => staff.on('connect', () => resolve()));
    const received = new Promise((resolve) => staff.on('chat:message', resolve));
    db.visitorSession.create.mockResolvedValue({ id: 's', expiresAt: new Date(Date.now() + 1000) });
    db.message.create.mockResolvedValue({ id: 1, body: 'Olá' });
    await request(app).post('/api/chat/messages').send({ body: 'Olá' });
    await expect(received).resolves.toMatchObject({ conversationId: 3 });

    intruder.close();
    staff.close();
    await io.close();
  });
});

import cookieParser from 'cookie-parser';
import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  findUnique: vi.fn(),
  findUniqueOrThrow: vi.fn(),
  update: vi.fn(),
}));
const qr = vi.hoisted(() => ({ deleteMany: vi.fn() }));
vi.mock('../src/models/prisma.js', () => ({ prisma: { user: db, qrLogin: qr } }));

const { app } = await import('../src/app.js');
const { hashPassword } = await import('../src/services/password.js');
const { startSession } = await import('../src/services/session.js');

const signer = express();
signer.use(cookieParser());
signer.get('/', (_req, res) => {
  startSession(res, { id: 1, tokenVersion: 0 });
  res.end();
});

const account = { id: 1, role: 'STAFF', status: 'ACTIVE', tokenVersion: 0, passwordHash: '' };
let cookie: string;

beforeEach(async () => {
  vi.resetAllMocks();
  account.passwordHash = await hashPassword('antiga123');
  db.findUnique.mockResolvedValue(account);
  db.findUniqueOrThrow.mockResolvedValue(account);
  db.update.mockResolvedValue({ ...account, tokenVersion: 1 });
  cookie = (await request(signer).get('/')).headers['set-cookie']![0]!;
});

const changePassword = (current: string) =>
  request(app)
    .put('/api/profile/password')
    .set('Cookie', cookie)
    .send({ current, password: 'nova12345' });

describe('perfil', () => {
  it('não deixa mudar o próprio perfil nem o estado', async () => {
    await request(app)
      .patch('/api/profile')
      .set('Cookie', cookie)
      .send({ name: 'Rui', email: 'rui@museu.local', role: 'ADMIN', status: 'ACTIVE' });
    expect(db.update.mock.calls[0]![0].data).toEqual({ name: 'Rui', email: 'rui@museu.local' });
  });

  it('exige a password atual', async () => {
    expect((await changePassword('errada')).status).toBe(400);
    expect(db.update).not.toHaveBeenCalled();
  });

  it('mudar a password termina as outras sessões e renova a atual', async () => {
    const res = await changePassword('antiga123');
    expect(res.status).toBe(204);
    expect(db.update.mock.calls[0]![0].data.tokenVersion).toEqual({ increment: 1 });
    expect(res.headers['set-cookie']![0]).toContain('museu_session=');
  });
});

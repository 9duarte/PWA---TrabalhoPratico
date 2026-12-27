import cookieParser from 'cookie-parser';
import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  findUnique: vi.fn(),
  findMany: vi.fn(),
  count: vi.fn(),
  updateMany: vi.fn(),
  deleteMany: vi.fn(),
  findUniqueOrThrow: vi.fn(),
  create: vi.fn(),
}));
vi.mock('../src/models/prisma.js', () => ({
  prisma: { user: db, $transaction: (run: (tx: object) => unknown) => run({ user: db }) },
}));

const { app } = await import('../src/app.js');
const { startSession } = await import('../src/services/session.js');

const signer = express();
signer.use(cookieParser());
signer.get('/', (_req, res) => {
  startSession(res, { id: 1, tokenVersion: 0 });
  res.end();
});

let cookie: string;
beforeEach(async () => {
  vi.resetAllMocks();
  db.findUnique.mockResolvedValue({ id: 1, role: 'ADMIN', status: 'ACTIVE', tokenVersion: 0 });
  cookie = (await request(signer).get('/')).headers['set-cookie']![0]!;
});

const call = (method: 'get' | 'post' | 'patch' | 'delete', url: string, body?: object) =>
  request(app)[method](`/api/users${url}`).set('Cookie', cookie).send(body);

describe('pedidos de acesso', () => {
  it('só o Administrador os vê', async () => {
    db.findUnique.mockResolvedValue({ id: 1, role: 'MANAGER', status: 'ACTIVE', tokenVersion: 0 });
    expect((await call('get', '')).status).toBe(403);
    expect(db.findMany).not.toHaveBeenCalled();
  });

  it('a listagem não inclui o hash da password nem, por omissão, os pendentes', async () => {
    db.findMany.mockResolvedValue([]);
    db.count.mockResolvedValue(0);
    expect((await call('get', '')).status).toBe(200);
    const [{ select, where }] = db.findMany.mock.calls[0]!;
    expect(select).not.toHaveProperty('passwordHash');
    expect(where.status).toEqual({ not: 'PENDING' });
  });

  it('aprovar atribui o perfil e só atua em pendentes', async () => {
    db.updateMany.mockResolvedValue({ count: 1 });
    expect((await call('post', '/5/approve', { role: 'MANAGER' })).status).toBe(204);
    expect(db.updateMany).toHaveBeenCalledWith({
      where: { id: 5, status: 'PENDING' },
      data: { role: 'MANAGER', status: 'ACTIVE' },
    });
  });

  it('rejeitar não apaga contas que já não estão pendentes', async () => {
    db.deleteMany.mockResolvedValue({ count: 0 });
    expect((await call('delete', '/5')).status).toBe(404);
    expect(db.deleteMany).toHaveBeenCalledWith({ where: { id: 5, status: 'PENDING' } });
  });
});

describe('gestão de funcionários', () => {
  beforeEach(() => {
    db.updateMany.mockResolvedValue({ count: 1 });
    db.count.mockResolvedValue(1);
    db.findUniqueOrThrow.mockResolvedValue({ id: 5 });
  });

  it('não deixa desativar a própria conta nem mudar o próprio perfil', async () => {
    expect((await call('patch', '/1/status', { status: 'INACTIVE' })).status).toBe(409);
    const self = { name: 'Ana', email: 'ana@museu.local', role: 'STAFF' };
    expect((await call('patch', '/1', self)).status).toBe(409);
    expect(db.updateMany).not.toHaveBeenCalled();
  });

  it('não deixa o museu sem Administrador ativo', async () => {
    db.count.mockResolvedValue(0);
    expect((await call('patch', '/5/status', { status: 'INACTIVE' })).status).toBe(409);
  });

  it('desativar termina as sessões', async () => {
    expect((await call('patch', '/5/status', { status: 'INACTIVE' })).status).toBe(200);
    expect(db.updateMany.mock.calls[0]![0].data).toEqual({
      status: 'INACTIVE',
      tokenVersion: { increment: 1 },
    });
  });

  it('criar guarda o hash e não a password', async () => {
    db.create.mockResolvedValue({ id: 6 });
    const form = { name: 'Rui', username: 'rui', email: 'rui@museu.local', role: 'MANAGER' };
    expect((await call('post', '', { ...form, password: 'segredo123' })).status).toBe(201);
    const { data } = db.create.mock.calls[0]![0];
    expect(data).not.toHaveProperty('password');
    expect(data.status).toBe('ACTIVE');
  });
});

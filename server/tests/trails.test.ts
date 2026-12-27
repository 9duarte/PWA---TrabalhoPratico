import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  trail: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    delete: vi.fn(),
  },
  trailPoint: { count: vi.fn(), createMany: vi.fn(), deleteMany: vi.fn() },
  point: { count: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

const data = { name: 'Destaques', description: 'A não perder.', durationMinutes: 45 };
const form = { ...data, pointIds: [7, 3] };
const trail = { id: 1, status: 'DRAFT', points: [], _count: { completions: 0 } };
let cookie: string;

const as = (role: string) => db.user.findUnique.mockResolvedValue(account(role));

beforeEach(async () => {
  vi.resetAllMocks();
  as('MANAGER');
  db.trail.findUnique.mockResolvedValue(trail);
  db.trail.create.mockResolvedValue({ id: 1 });
  db.trail.updateMany.mockResolvedValue({ count: 1 });
  db.point.count.mockResolvedValue(2);
  db.trailPoint.count.mockResolvedValue(1);
  db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
  cookie = await sessionCookie();
});

const call = (method: 'post' | 'put' | 'patch' | 'delete', path = '', body?: object) =>
  request(app)[method](`/api/trails${path}`).set('Cookie', cookie).send(body);

describe('criar e editar percursos', () => {
  it('nascem em rascunho, com os pontos pela ordem enviada', async () => {
    as('STAFF');
    expect((await call('post', '', { ...form, status: 'PUBLISHED' })).status).toBe(201);
    expect(db.trail.create.mock.calls[0]![0].data).toEqual({
      ...data,
      points: {
        create: [
          { pointId: 7, position: 0 },
          { pointId: 3, position: 1 },
        ],
      },
    });
  });

  it('editar substitui a sequência', async () => {
    expect((await call('put', '/1', form)).status).toBe(200);
    expect(db.trailPoint.deleteMany).toHaveBeenCalledWith({ where: { trailId: 1 } });
    expect(db.trailPoint.createMany).toHaveBeenCalledWith({
      data: [
        { trailId: 1, pointId: 7, position: 0 },
        { trailId: 1, pointId: 3, position: 1 },
      ],
    });
  });

  it.each([{ pointIds: [7, 7] }, { durationMinutes: 0 }, { durationMinutes: 'abc' }, { name: '' }])(
    'recusa dados inválidos: %o',
    async (wrong) => {
      expect((await call('post', '', { ...form, ...wrong })).status).toBe(400);
      expect(db.trail.create).not.toHaveBeenCalled();
    },
  );

  it('recusa pontos inexistentes ou arquivados', async () => {
    db.point.count.mockResolvedValue(1);
    expect((await call('post', '', form)).status).toBe(400);
    expect(db.trail.create).not.toHaveBeenCalled();
  });

  it('o Utilizador edita rascunhos mas não percursos publicados', async () => {
    as('STAFF');
    expect((await call('put', '/1', form)).status).toBe(200);
    db.trail.findUnique.mockResolvedValue({ ...trail, status: 'PUBLISHED' });
    expect((await call('put', '/1', form)).status).toBe(403);
    expect(db.trail.update).toHaveBeenCalledOnce();
  });

  it('um percurso publicado que fique sem pontos visíveis passa a rascunho', async () => {
    db.trail.findUnique.mockResolvedValue({ ...trail, status: 'PUBLISHED' });
    db.trailPoint.count.mockResolvedValue(0);
    const res = await call('put', '/1', form);
    expect(res.body.warnings).toHaveLength(1);
    expect(db.trail.update).toHaveBeenLastCalledWith({
      where: { id: 1 },
      data: { status: 'DRAFT' },
    });
  });
});

describe('publicar e apagar percursos', () => {
  it('o Utilizador não publica nem apaga', async () => {
    as('STAFF');
    expect((await call('patch', '/1/status', { status: 'PUBLISHED' })).status).toBe(403);
    expect((await call('delete', '/1')).status).toBe(403);
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it('só se publica com um ponto visível', async () => {
    expect((await call('patch', '/1/status', { status: 'PUBLISHED' })).status).toBe(200);
    db.trailPoint.count.mockResolvedValue(0);
    expect((await call('patch', '/1/status', { status: 'PUBLISHED' })).status).toBe(409);
    expect((await call('patch', '/1/status', { status: 'DRAFT' })).status).toBe(200);
  });

  it('não se apaga um percurso já concluído', async () => {
    expect((await call('delete', '/1')).status).toBe(200);
    db.trail.findUnique.mockResolvedValue({ ...trail, _count: { completions: 2 } });
    expect((await call('delete', '/1')).status).toBe(409);
    expect(db.trail.delete).toHaveBeenCalledOnce();
  });
});

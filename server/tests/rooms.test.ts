import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  room: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
    delete: vi.fn(),
  },
  trail: { findMany: vi.fn(), updateMany: vi.fn() },
  file: { delete: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

const form = { name: 'Sala Azul', description: 'Pintura.' };
let cookie: string;

const as = (role: string) => db.user.findUnique.mockResolvedValue(account(role));

beforeEach(async () => {
  vi.resetAllMocks();
  as('MANAGER');
  db.room.findUnique.mockResolvedValue({ id: 2, status: 'DRAFT', imageId: null, points: [] });
  db.room.create.mockResolvedValue({ id: 2 });
  db.room.updateMany.mockResolvedValue({ count: 1 });
  db.trail.findMany.mockResolvedValue([]);
  db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
  cookie = await sessionCookie();
});

const call = (method: 'get' | 'post' | 'put' | 'patch' | 'delete', path = '', body?: object) =>
  request(app)[method](`/api/rooms${path}`).set('Cookie', cookie).send(body);

describe('salas', () => {
  it('não são acessíveis sem sessão', async () => {
    expect((await request(app).get('/api/rooms')).status).toBe(401);
  });

  it('listam com pesquisa, filtro, ordenação e página', async () => {
    db.room.findMany.mockResolvedValue([]);
    db.room.count.mockResolvedValue(0);
    await call('get', '?search=azul&status=DRAFT&sort=name&order=desc&page=3');
    expect(db.room.findMany.mock.calls[0]![0]).toMatchObject({
      where: { status: 'DRAFT', OR: [{ name: { contains: 'azul' } }, {}] },
      orderBy: [{ name: 'desc' }, { id: 'asc' }],
      skip: 20,
      take: 10,
    });
  });

  it('nascem sempre em rascunho', async () => {
    as('STAFF');
    expect((await call('post', '', { ...form, status: 'PUBLISHED' })).status).toBe(201);
    expect(db.room.create.mock.calls[0]![0].data).toEqual(form);
  });

  it('o Utilizador edita rascunhos mas não salas publicadas', async () => {
    as('STAFF');
    expect((await call('put', '/2', form)).status).toBe(200);
    db.room.findUnique.mockResolvedValue({ id: 2, status: 'PUBLISHED' });
    expect((await call('put', '/2', form)).status).toBe(403);
    expect(db.room.updateMany).toHaveBeenCalledOnce();
  });

  it('o Utilizador não publica nem apaga', async () => {
    as('STAFF');
    expect((await call('patch', '/2/status', { status: 'PUBLISHED' })).status).toBe(403);
    expect((await call('delete', '/2')).status).toBe(403);
    expect(db.$transaction).not.toHaveBeenCalled();
  });
});

describe('despublicar uma sala', () => {
  it('passa a rascunho os percursos que ficam sem pontos visíveis', async () => {
    db.trail.findMany.mockResolvedValue([{ id: 3, name: 'Destaques' }]);
    const res = await call('patch', '/2/status', { status: 'DRAFT' });
    expect(res.body.warnings[0]).toContain('Destaques');
    expect(db.trail.updateMany).toHaveBeenCalledWith({
      where: { id: { in: [3] } },
      data: { status: 'DRAFT' },
    });
  });

  it('publicar não mexe nos percursos', async () => {
    const res = await call('patch', '/2/status', { status: 'PUBLISHED' });
    expect(res.body.warnings).toEqual([]);
    expect(db.trail.updateMany).not.toHaveBeenCalled();
  });
});

describe('apagar uma sala', () => {
  it('é bloqueado se tiver pontos, mesmo arquivados', async () => {
    db.room.findUnique.mockResolvedValue({ imageId: null, points: [{ status: 'ARCHIVED' }] });
    const res = await call('delete', '/2');
    expect(res.status).toBe(409);
    expect(res.body.error).toContain('1 arquivado');
    expect(db.room.delete).not.toHaveBeenCalled();
  });

  it('sem pontos, apaga também a imagem', async () => {
    db.room.findUnique.mockResolvedValue({ imageId: 9, points: [] });
    expect((await call('delete', '/2')).status).toBe(200);
    expect(db.room.delete).toHaveBeenCalledWith({ where: { id: 2 } });
    expect(db.file.delete).toHaveBeenCalledWith({ where: { id: 9 } });
  });
});

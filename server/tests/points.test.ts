import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  room: { findUnique: vi.fn(), findMany: vi.fn() },
  point: { findUnique: vi.fn(), create: vi.fn(), updateMany: vi.fn() },
  trail: { findMany: vi.fn(), updateMany: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

const form = { title: 'A Ronda', description: 'Quadro.', category: 'PAINTING', roomId: 2 };
let cookie: string;

beforeEach(async () => {
  vi.resetAllMocks();
  db.user.findUnique.mockResolvedValue(account('STAFF'));
  db.room.findUnique.mockResolvedValue({ id: 2, status: 'PUBLISHED' });
  db.point.findUnique.mockResolvedValue({ id: 7, status: 'DRAFT' });
  db.point.create.mockResolvedValue({ id: 7 });
  db.point.updateMany.mockResolvedValue({ count: 1 });
  db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
  cookie = await sessionCookie();
});

const create = (body: object) => request(app).post('/api/points').set('Cookie', cookie).send(body);
const update = () => request(app).put('/api/points/7').set('Cookie', cookie).send(form);

describe('pontos de interesse', () => {
  it('nascem em rascunho, com código gerado pelo servidor', async () => {
    expect((await create({ ...form, code: 'MEU', status: 'PUBLISHED' })).status).toBe(201);
    const { data } = db.point.create.mock.calls[0]![0];
    expect(data.code).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
    expect(data).not.toHaveProperty('status');
  });

  it('recusam uma sala inexistente ou arquivada', async () => {
    db.room.findUnique.mockResolvedValue({ id: 2, status: 'ARCHIVED' });
    expect((await create(form)).status).toBe(400);
    expect(db.point.create).not.toHaveBeenCalled();
  });

  it('o Utilizador edita rascunhos mas não pontos publicados', async () => {
    expect((await update()).status).toBe(200);
    db.point.findUnique.mockResolvedValue({ id: 7, status: 'PUBLISHED' });
    expect((await update()).status).toBe(403);
    expect(db.point.updateMany).toHaveBeenCalledTimes(1);
  });

  it('o Gestor edita pontos publicados', async () => {
    db.user.findUnique.mockResolvedValue(account('MANAGER'));
    db.point.findUnique.mockResolvedValue({ id: 7, status: 'PUBLISHED' });
    expect((await update()).status).toBe(200);
  });
});

describe('publicação de pontos', () => {
  const setStatus = (status: string) =>
    request(app).patch('/api/points/7/status').set('Cookie', cookie).send({ status });

  beforeEach(() => {
    db.user.findUnique.mockResolvedValue(account('MANAGER'));
    db.point.findUnique.mockResolvedValue({ id: 7, room: { status: 'PUBLISHED' } });
    db.trail.findMany.mockResolvedValue([]);
  });

  it('o Utilizador não pode publicar', async () => {
    db.user.findUnique.mockResolvedValue(account('STAFF'));
    expect((await setStatus('PUBLISHED')).status).toBe(403);
    expect(db.point.updateMany).not.toHaveBeenCalled();
  });

  it('despublicar o último ponto de um percurso despublica o percurso', async () => {
    db.trail.findMany.mockResolvedValue([{ id: 3, name: 'Destaques' }]);
    const res = await setStatus('DRAFT');
    expect(res.body.warnings[0]).toContain('Destaques');
    expect(db.trail.updateMany).toHaveBeenCalledWith({
      where: { id: { in: [3] } },
      data: { status: 'DRAFT' },
    });
  });

  it('avisa quando a sala não está publicada', async () => {
    db.point.findUnique.mockResolvedValue({ id: 7, room: { status: 'DRAFT' } });
    expect((await setStatus('PUBLISHED')).body.warnings).toHaveLength(1);
  });
});

import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  room: { findMany: vi.fn(), findFirst: vi.fn() },
  trail: { findMany: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn() },
  visitorSession: { findUnique: vi.fn(), create: vi.fn(), findUniqueOrThrow: vi.fn() },
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

const visible = { status: 'PUBLISHED', room: { status: 'PUBLISHED' } };
const get = (path: string) => request(app).get(`/api/guide${path}`);

beforeEach(() => vi.resetAllMocks());

describe('salas e percursos do guia', () => {
  it.each([
    ['/rooms', db.room.findMany, visible],
    ['/trails', db.trail.findMany, { point: visible }],
  ])('%s só mostra e só conta o que está publicado', async (path, findMany, where) => {
    findMany.mockResolvedValue([{ id: 1, name: 'A', _count: { points: 2 } }]);
    const res = await get(`${path}?search=azul&status=DRAFT`);
    expect(Object.values(res.body)[0]).toEqual([{ id: 1, name: 'A', pointCount: 2 }]);
    const query = findMany.mock.calls[0]![0];
    expect(query.where).toMatchObject({
      status: 'PUBLISHED',
      OR: [{ name: { contains: 'azul' } }, { description: { contains: 'azul' } }],
    });
    expect(query.select._count.select.points.where).toEqual(where);
  });

  it.each([
    ['/rooms/2', db.room.findFirst],
    ['/trails/2', db.trail.findFirst],
  ])('%s responde 404 se não estiver publicado', async (path, findFirst) => {
    findFirst.mockResolvedValue(null);
    expect((await get(path)).status).toBe(404);
    expect(findFirst.mock.calls[0]![0].where).toEqual({ id: 2, status: 'PUBLISHED' });
  });

  it('um percurso mostra o progresso só a quem tem uma visita', async () => {
    db.trail.findFirst.mockResolvedValue({
      id: 2,
      name: 'Destaques',
      points: [{ point: { id: 7 } }, { point: { id: 3 } }],
    });
    const anonymous = await get('/trails/2');
    expect(anonymous.body).toMatchObject({ active: false, progress: null });
    expect(anonymous.body.trail.points).toEqual([
      { id: 7, visited: false },
      { id: 3, visited: false },
    ]);

    const session = { id: 'abc', expiresAt: new Date(Date.now() + 60_000), activeTrailId: 2 };
    db.visitorSession.create.mockResolvedValue(session);
    db.visitorSession.findUnique.mockResolvedValue(session);
    db.visitorSession.findUniqueOrThrow.mockResolvedValue({ activeTrailId: null, answers: [] });
    db.trail.findUnique.mockResolvedValue({
      id: 2,
      name: 'Destaques',
      points: [
        { point: { id: 7, visits: [{ id: 1 }], challenges: [] } },
        { point: { id: 3, visits: [], challenges: [] } },
      ],
    });
    const cookie = (await request(app).post('/api/visit')).headers['set-cookie']![0]!;
    const { body } = await get('/trails/2').set('Cookie', cookie);
    expect(body).toMatchObject({ active: true, progress: { done: 1, total: 2 } });
    expect(body.trail.points.map((point: { visited: boolean }) => point.visited)).toEqual([
      true,
      false,
    ]);
  });
});

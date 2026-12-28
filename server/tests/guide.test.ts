import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  point: { findUnique: vi.fn(), findMany: vi.fn(), count: vi.fn() },
  visitorSession: { findUnique: vi.fn(), findUniqueOrThrow: vi.fn(), create: vi.fn() },
  visit: { findUnique: vi.fn() },
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

const point = { id: 1, code: 'ABC234', status: 'PUBLISHED', room: { status: 'PUBLISHED' } };
const open = () => request(app).get('/api/guide/points/abc234');

beforeEach(() => {
  vi.resetAllMocks();
  db.point.findUnique.mockResolvedValue(point);
  db.visitorSession.findUniqueOrThrow.mockResolvedValue({ activeTrailId: null, answers: [] });
});

describe('os visitantes não veem rascunhos', () => {
  it('a listagem só pede pontos publicados em salas publicadas', async () => {
    db.point.findMany.mockResolvedValue([]);
    db.point.count.mockResolvedValue(0);
    await request(app).get('/api/guide/points?status=DRAFT');
    expect(db.point.findMany.mock.calls[0]![0].where).toMatchObject({
      status: 'PUBLISHED',
      room: { status: 'PUBLISHED' },
    });
  });

  it.each([{ status: 'DRAFT' }, { room: { status: 'DRAFT' } }])('esconde %o', async (change) => {
    db.point.findUnique.mockResolvedValue({ ...point, ...change });
    expect((await open()).status).toBe(404);
  });

  it('um ponto arquivado responde "peça indisponível"', async () => {
    db.point.findUnique.mockResolvedValue({ ...point, status: 'ARCHIVED' });
    const res = await open();
    expect(res.status).toBe(410);
    expect(res.body.error).toBe('Peça indisponível');
  });
});

describe('sessão de visitante', () => {
  const session = { id: 'abc', expiresAt: new Date(Date.now() + 60_000), activeTrailId: null };

  it('é criada ao iniciar e reutilizada depois', async () => {
    db.visitorSession.create.mockResolvedValue(session);
    db.visitorSession.findUnique.mockResolvedValue(session);
    const first = await request(app).post('/api/visit');
    expect(first.status).toBe(200);
    const cookie = first.headers['set-cookie']![0]!;
    expect((await request(app).post('/api/visit').set('Cookie', cookie)).status).toBe(200);
    expect(db.visitorSession.create).toHaveBeenCalledTimes(1);
  });

  it('expirada deixa de contar', async () => {
    db.visitorSession.create.mockResolvedValue(session);
    const cookie = (await request(app).post('/api/visit')).headers['set-cookie']![0]!;
    db.visitorSession.findUnique.mockResolvedValue({ ...session, expiresAt: new Date(0) });
    expect((await request(app).get('/api/visit').set('Cookie', cookie)).body.visit).toBeNull();
  });
});

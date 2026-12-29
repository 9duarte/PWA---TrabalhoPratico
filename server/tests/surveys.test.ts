import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  survey: { findUnique: vi.fn(), create: vi.fn(), findMany: vi.fn(), count: vi.fn() },
  visitorSession: { findUnique: vi.fn(), create: vi.fn() },
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

const answers = { overall: 5, clarity: 4, comment: '  ' };
const send = (body: object) => request(app).post('/api/visit/survey').send(body);

beforeEach(() => {
  vi.resetAllMocks();
  db.visitorSession.create.mockResolvedValue({ id: 'abc' });
});

describe('avaliar a visita', () => {
  it('guarda as notas na sessão do visitante', async () => {
    db.survey.create.mockResolvedValue({ id: 1 });
    // A sessão não se escolhe no pedido
    expect((await send({ ...answers, sessionId: 'outra' })).status).toBe(201);
    expect(db.survey.create.mock.calls[0]![0].data).toEqual({
      overall: 5,
      clarity: 4,
      comment: null,
      sessionId: 'abc',
    });
  });

  it('só aceita uma por sessão', async () => {
    db.survey.create.mockRejectedValue({ code: 'P2002' });
    const res = await send(answers);
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Já avaliou esta visita');
  });

  it.each([
    { overall: 0 },
    { overall: 6 },
    { clarity: 2.5 },
    { clarity: null },
    { comment: 'a'.repeat(1001) },
  ])('recusa %o sem criar uma sessão', async (wrong) => {
    expect((await send({ ...answers, ...wrong })).status).toBe(400);
    expect(db.visitorSession.create).not.toHaveBeenCalled();
  });

  it('sem visita não há avaliação', async () => {
    expect((await request(app).get('/api/visit/survey')).body).toEqual({ survey: null });
    expect(db.survey.findUnique).not.toHaveBeenCalled();
  });
});

describe('consultar avaliações', () => {
  const list = async (query = '') =>
    request(app)
      .get(`/api/surveys${query}`)
      .set('Cookie', await sessionCookie());

  it('é só para Administrador e Gestor', async () => {
    expect((await request(app).get('/api/surveys')).status).toBe(401);
    db.user.findUnique.mockResolvedValue(account('STAFF'));
    expect((await list()).status).toBe(403);
    expect(db.survey.findMany).not.toHaveBeenCalled();
  });

  it('filtra por texto, nota e datas, com o último dia incluído', async () => {
    db.user.findUnique.mockResolvedValue(account('MANAGER'));
    db.survey.findMany.mockResolvedValue([]);
    db.survey.count.mockResolvedValue(0);
    const res = await list('?search=sala&overall=4&from=2027-01-30&to=2027-01-31');
    expect(res.status).toBe(200);
    expect(db.survey.findMany.mock.calls[0]![0].where).toEqual({
      overall: 4,
      comment: { contains: 'sala' },
      createdAt: { gte: new Date(2027, 0, 30), lt: new Date(2027, 1, 1) },
    });
  });

  it.each(['from=ontem', 'to=2027-02-30', 'overall=6'])('recusa %s', async (query) => {
    db.user.findUnique.mockResolvedValue(account('ADMIN'));
    expect((await list(`?${query}`)).status).toBe(400);
  });
});

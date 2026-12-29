import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  point: { findUnique: vi.fn(), updateMany: vi.fn() },
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

const sections = ['challenges', 'description', 'gallery', 'video', 'documents'].map((key) => ({
  key,
  visible: true,
}));
let cookie: string;

const save = (body: object) =>
  request(app).put('/api/points/7/layout').set('Cookie', cookie).send(body);
const hide = (hidden: string) =>
  sections.map((section) => ({ ...section, visible: section.key !== hidden }));

beforeEach(async () => {
  vi.resetAllMocks();
  db.user.findUnique.mockResolvedValue(account('STAFF'));
  db.point.findUnique.mockResolvedValue({ id: 7, status: 'DRAFT' });
  db.point.updateMany.mockResolvedValue({ count: 1 });
  cookie = await sessionCookie();
});

describe('modelo de apresentação de um ponto', () => {
  it('guarda o modelo, a ordem e a visibilidade, e mais nada', async () => {
    const body = { layout: 'SIDE_BY_SIDE', sections: hide('gallery') };
    expect((await save({ ...body, status: 'PUBLISHED', title: 'x' })).status).toBe(200);
    expect(db.point.updateMany).toHaveBeenCalledWith({
      where: { id: 7, status: 'DRAFT' },
      data: body,
    });
  });

  it.each([
    ['modelo desconhecido', { layout: 'OUTRO', sections }],
    ['secção em falta', { layout: 'HERO', sections: sections.slice(1) }],
    ['secção repetida', { layout: 'HERO', sections: [sections[0], ...sections.slice(0, 4)] }],
    ['descrição oculta', { layout: 'HERO', sections: hide('description') }],
    ['desafios ocultos', { layout: 'HERO', sections: hide('challenges') }],
  ])('recusa: %s', async (_name, body) => {
    expect((await save(body)).status).toBe(400);
    expect(db.point.updateMany).not.toHaveBeenCalled();
  });

  it('o Utilizador só o altera em rascunhos; o Gestor também nos publicados', async () => {
    db.point.findUnique.mockResolvedValue({ id: 7, status: 'PUBLISHED' });
    expect((await save({ layout: 'HERO', sections })).status).toBe(403);
    db.user.findUnique.mockResolvedValue(account('MANAGER'));
    expect((await save({ layout: 'HERO', sections })).status).toBe(200);
  });

  it('a pré-visualização de um rascunho exige sessão', async () => {
    expect((await request(app).get('/api/points/7/layout')).status).toBe(401);
    expect((await request(app).get('/api/points/7/layout').set('Cookie', cookie)).status).toBe(200);
  });
});

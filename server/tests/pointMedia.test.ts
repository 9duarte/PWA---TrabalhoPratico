import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  point: { findUnique: vi.fn() },
  file: { create: vi.fn(), deleteMany: vi.fn() },
  videoLink: { create: vi.fn() },
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

let cookie: string;
beforeEach(async () => {
  vi.resetAllMocks();
  db.user.findUnique.mockResolvedValue(account('STAFF'));
  db.point.findUnique.mockResolvedValue({ id: 7, status: 'DRAFT' });
  cookie = await sessionCookie();
});

const post = (path: string) => request(app).post(`/api/points/7${path}`).set('Cookie', cookie);

describe('ficheiros e vídeos de um ponto', () => {
  it('recusa um "PDF" que não o é', async () => {
    const res = await post('/documents').attach('document', Buffer.from('<html>'), 'a.pdf');
    expect(res.status).toBe(400);
    expect(db.file.create).not.toHaveBeenCalled();
  });

  it('guarda um PDF ligado ao ponto', async () => {
    const res = await post('/documents').attach('document', Buffer.from('%PDF-1.7'), 'a.pdf');
    expect(res.status).toBe(201);
    expect(db.file.create.mock.calls[0]![0].data).toMatchObject({ kind: 'PDF', pointId: 7 });
  });

  it('só aceita vídeos http(s)', async () => {
    expect((await post('/videos').send({ url: 'javascript:alert(1)' })).status).toBe(400);
    expect(db.videoLink.create).not.toHaveBeenCalled();
  });

  it('o Utilizador não altera ficheiros de um ponto publicado', async () => {
    db.point.findUnique.mockResolvedValue({ id: 7, status: 'PUBLISHED' });
    expect((await post('/videos').send({ url: 'https://exemplo.pt/v' })).status).toBe(403);
  });
});

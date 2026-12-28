import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { account, sessionCookie } from './helpers.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  museum: { findUnique: vi.fn(), upsert: vi.fn(), update: vi.fn() },
  file: { findFirst: vi.fn(), create: vi.fn(), delete: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');

const form = {
  name: 'Museu Exemplo',
  description: 'História da cidade.',
  email: 'geral@museu.pt',
  phone: '255 000 000',
  openingHours: '10h às 18h',
};
const png = Buffer.from('\x89PNG\r\n\x1a\nconteúdo', 'latin1');
let cookie: string;

beforeEach(async () => {
  vi.resetAllMocks();
  db.user.findUnique.mockResolvedValue(account('ADMIN'));
  db.museum.findUnique.mockResolvedValue({ id: 1, imageId: 4 });
  db.file.create.mockResolvedValue({ id: 5 });
  db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
  cookie = await sessionCookie();
});

const save = (body: object) => request(app).put('/api/museum').set('Cookie', cookie).send(body);
const upload = (data: Buffer, name = 'foto.png') =>
  request(app).put('/api/museum/image').set('Cookie', cookie).attach('image', data, name);

describe('dados do museu', () => {
  it('são públicos', async () => {
    expect((await request(app).get('/api/museum')).status).toBe(200);
  });

  it('só o Administrador os altera', async () => {
    expect((await save(form)).status).toBe(200);
    for (const role of ['MANAGER', 'STAFF']) {
      db.user.findUnique.mockResolvedValue(account(role));
      expect((await save(form)).status).toBe(403);
      expect((await upload(png)).status).toBe(403);
    }
    expect((await request(app).put('/api/museum').send(form)).status).toBe(401);
    expect(db.museum.upsert).toHaveBeenCalledOnce();
  });

  it.each([{ email: 'sem-arroba' }, { phone: 'abc' }, { name: ' ' }])(
    'recusa dados inválidos: %o',
    async (wrong) => {
      expect((await save({ ...form, ...wrong })).status).toBe(400);
      expect(db.museum.upsert).not.toHaveBeenCalled();
    },
  );
});

describe('imagem do museu', () => {
  it('substitui a anterior e guarda a fonte', async () => {
    expect((await upload(png).field('credit', 'Ana, CC BY')).status).toBe(200);
    expect(db.file.create.mock.calls[0]![0].data).toMatchObject({
      mimeType: 'image/png',
      size: png.length,
      credit: 'Ana, CC BY',
    });
    expect(db.museum.update).toHaveBeenCalledWith({ where: { id: 1 }, data: { imageId: 5 } });
    expect(db.file.delete).toHaveBeenCalledWith({ where: { id: 4 } });
  });

  it('recusa um ficheiro que só tem nome de imagem', async () => {
    const res = await upload(Buffer.from('<script>alert(1)</script>'));
    expect(res.status).toBe(400);
    expect(db.file.create).not.toHaveBeenCalled();
  });

  it('recusa mais de 4 MB', async () => {
    const res = await upload(Buffer.concat([png, Buffer.alloc(4 * 1024 * 1024)]));
    expect(res.status).toBe(413);
    expect(db.file.create).not.toHaveBeenCalled();
  });

  it('pede primeiro os dados do museu', async () => {
    db.museum.findUnique.mockResolvedValue(null);
    expect((await upload(png)).status).toBe(409);
  });
});

describe('ficheiros', () => {
  const file = { mimeType: 'image/png', data: new Uint8Array(png) };

  it('um ficheiro público abre sem sessão', async () => {
    db.file.findFirst.mockResolvedValue(file);
    const res = await request(app).get('/api/files/5');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('image/png');
  });

  it('um ficheiro de um rascunho exige sessão', async () => {
    // A primeira procura é a pública e não o encontra
    db.file.findFirst.mockResolvedValueOnce(null).mockResolvedValue(file);
    expect((await request(app).get('/api/files/5')).status).toBe(401);

    db.file.findFirst.mockReset();
    db.file.findFirst.mockResolvedValueOnce(null).mockResolvedValue(file);
    expect((await request(app).get('/api/files/5').set('Cookie', cookie)).status).toBe(200);
  });
});

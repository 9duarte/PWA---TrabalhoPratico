import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const findFirst = vi.fn();
const findUnique = vi.fn();
vi.mock('../src/models/prisma.js', () => ({ prisma: { user: { findFirst, findUnique } } }));

const { app } = await import('../src/app.js');
const { hashPassword } = await import('../src/services/password.js');

const account = {
  id: 1,
  name: 'Ana',
  username: 'ana',
  email: 'ana@museu.local',
  role: 'ADMIN',
  status: 'ACTIVE',
  tokenVersion: 0,
  passwordHash: '',
};
const credentials = { identifier: 'ana', password: 'segredo123' };

beforeAll(async () => {
  account.passwordHash = await hashPassword(credentials.password);
});

beforeEach(() => {
  findFirst.mockReset().mockResolvedValue(account);
  findUnique.mockReset().mockResolvedValue(account);
});

const login = async () => {
  const res = await request(app).post('/api/auth/login').send(credentials);
  return res.headers['set-cookie']![0]!;
};

describe('login', () => {
  it('cria um cookie httpOnly e não devolve o hash', async () => {
    const res = await request(app).post('/api/auth/login').send(credentials);
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie']![0]).toContain('HttpOnly');
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  it('dá a mesma resposta a password errada e a conta inexistente', async () => {
    const wrong = await request(app)
      .post('/api/auth/login')
      .send({ ...credentials, password: 'errada' });
    findFirst.mockResolvedValue(null);
    const unknown = await request(app).post('/api/auth/login').send(credentials);
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it.each(['PENDING', 'INACTIVE'])('recusa uma conta %s', async (status) => {
    findFirst.mockResolvedValue({ ...account, status });
    const res = await request(app).post('/api/auth/login').send(credentials);
    expect(res.status).toBe(403);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('valida os campos', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });
});

describe('sessão', () => {
  it('devolve o utilizador autenticado', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', await login());
    expect(res.status).toBe(200);
    expect(res.body.user.username).toBe('ana');
  });

  it('recusa sem cookie ou com cookie adulterado', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    const res = await request(app).get('/api/auth/me').set('Cookie', 'museu_session=falso');
    expect(res.status).toBe(401);
  });

  it.each([{ status: 'INACTIVE' }, { tokenVersion: 1 }])(
    'termina quando a conta muda (%o)',
    async (change) => {
      const cookie = await login();
      findUnique.mockResolvedValue({ ...account, ...change });
      const res = await request(app).get('/api/auth/me').set('Cookie', cookie);
      expect(res.status).toBe(401);
    },
  );

  it('apaga o cookie no logout', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(204);
    expect(res.headers['set-cookie']![0]).toContain('Expires=Thu, 01 Jan 1970');
  });
});

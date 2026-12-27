import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const create = vi.fn();
vi.mock('../src/models/prisma.js', () => ({ prisma: { user: { create } } }));

const { app } = await import('../src/app.js');

const form = { name: 'Rui', username: 'rui', email: 'Rui@Museu.local', password: 'segredo123' };
const register = (body: object) => request(app).post('/api/auth/register').send(body);

beforeEach(() => {
  create.mockReset().mockResolvedValue({});
});

describe('registo', () => {
  it('cria sempre uma conta pendente de Utilizador, sem sessão', async () => {
    const res = await register({ ...form, role: 'ADMIN', status: 'ACTIVE' });
    expect(res.status).toBe(201);
    expect(res.headers['set-cookie']).toBeUndefined();
    const { data } = create.mock.calls[0]![0];
    expect(data).toMatchObject({ role: 'STAFF', status: 'PENDING', email: 'rui@museu.local' });
    expect(data.passwordHash).not.toContain(form.password);
  });

  it.each([
    { password: 'curta' },
    { username: 'rui@museu' },
    { email: 'sem-arroba' },
    { password: 'ç'.repeat(40) },
  ])('recusa %o', async (change) => {
    expect((await register({ ...form, ...change })).status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it('responde 409 a utilizador ou email repetidos', async () => {
    create.mockRejectedValue(Object.assign(new Error('unique'), { code: 'P2002' }));
    expect((await register(form)).status).toBe(409);
  });
});

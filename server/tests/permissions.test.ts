import cookieParser from 'cookie-parser';
import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import type { Role } from '../src/generated/prisma/client.js';

const findUnique = vi.fn();
vi.mock('../src/models/prisma.js', () => ({ prisma: { user: { findUnique } } }));

const { requireRole } = await import('../src/middleware/auth.js');
const { startSession } = await import('../src/services/session.js');

const app = express();
app.use(cookieParser());
app.get('/sessao', (_req, res) => {
  startSession(res, { id: 1, tokenVersion: 0 });
  res.end();
});
app.get('/gestao', requireRole('ADMIN', 'MANAGER'), (_req, res) => {
  res.end();
});

async function accessAs(role: Role) {
  findUnique.mockResolvedValue({ id: 1, role, status: 'ACTIVE', tokenVersion: 0 });
  const cookie = (await request(app).get('/sessao')).headers['set-cookie']![0]!;
  return (await request(app).get('/gestao').set('Cookie', cookie)).status;
}

describe('requireRole', () => {
  it('responde 401 sem sessão', async () => {
    expect((await request(app).get('/gestao')).status).toBe(401);
  });

  it.each([
    ['ADMIN', 200],
    ['MANAGER', 200],
    ['STAFF', 403],
  ] as const)('perfil %s recebe %i', async (role, status) => {
    expect(await accessAs(role)).toBe(status);
  });
});

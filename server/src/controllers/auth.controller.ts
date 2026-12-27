import type { Request, Response } from 'express';
import { z } from 'zod';
import type { SessionUser } from '../middleware/auth.js';
import { prisma } from '../models/prisma.js';
import { hashPassword, verifyPassword } from '../services/password.js';
import { endSession, startSession } from '../services/session.js';

const loginSchema = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(1),
});

// Comparar sempre com um hash, para o tempo de resposta não revelar se a conta existe
const dummyHash = hashPassword('conta-inexistente');

export async function login(req: Request, res: Response) {
  const { identifier, password } = loginSchema.parse(req.body);
  const user = await prisma.user.findFirst({
    where: { OR: [{ username: identifier }, { email: identifier }] },
  });

  const passwordOk = await verifyPassword(password, user?.passwordHash ?? (await dummyHash));
  if (!user || !passwordOk) {
    res.status(401).json({ error: 'Credenciais inválidas' });
    return;
  }
  if (user.status !== 'ACTIVE') {
    const error =
      user.status === 'PENDING' ? 'A conta aguarda aprovação' : 'A conta está desativada';
    res.status(403).json({ error });
    return;
  }

  startSession(res, user);
  const { id, name, username, email, role } = user;
  res.json({ user: { id, name, username, email, role } satisfies SessionUser });
}

export function logout(_req: Request, res: Response) {
  endSession(res);
  res.status(204).end();
}

export function me(_req: Request, res: Response) {
  res.json({ user: res.locals.user as SessionUser });
}

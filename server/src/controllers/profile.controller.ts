import type { Request, Response } from 'express';
import { z } from 'zod';
import type { SessionUser } from '../middleware/auth.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';
import { hashPassword, verifyPassword } from '../services/password.js';
import { startSession } from '../services/session.js';
import { userFields } from '../services/userFields.js';
import { disconnectUser } from '../sockets/index.js';

const currentUser = (res: Response) => res.locals.user as SessionUser;

export async function updateProfile(req: Request, res: Response) {
  // Só o nome e o email: o perfil e o estado são geridos pelo Administrador
  const data = z.object({ name: userFields.name, email: userFields.email }).parse(req.body);
  const user = await prisma.user.update({
    where: { id: currentUser(res).id },
    data,
    select: { id: true, name: true, username: true, email: true, role: true },
  });
  res.json({ user });
}

const passwordSchema = z.object({ current: z.string().min(1), password: userFields.password });

/** Muda a password e termina as outras sessões; a atual continua. */
export async function changePassword(req: Request, res: Response) {
  const { current, password } = passwordSchema.parse(req.body);
  const { id } = currentUser(res);
  const user = await prisma.user.findUniqueOrThrow({ where: { id } });
  // 400 e não 401: a sessão é válida, o que está errado é o campo
  if (!(await verifyPassword(current, user.passwordHash))) {
    throw new HttpError(400, 'A password atual está errada');
  }
  const updated = await prisma.user.update({
    where: { id },
    data: { passwordHash: await hashPassword(password), tokenVersion: { increment: 1 } },
  });
  // Um código QR por usar deixa de valer
  await prisma.qrLogin.deleteMany({ where: { userId: id } });
  disconnectUser(id);
  startSession(res, updated);
  res.status(204).end();
}

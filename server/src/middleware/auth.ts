import type { NextFunction, Request, Response } from 'express';
import type { Role } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { readSession } from '../services/session.js';

export interface SessionUser {
  id: number;
  name: string;
  username: string;
  email: string;
  role: Role;
}

/**
 * Exige sessão válida. A conta é lida em cada pedido, para que desativar um utilizador
 * ou mudar-lhe a password termine as sessões imediatamente.
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const session = readSession(req);
  const user = session && (await prisma.user.findUnique({ where: { id: session.userId } }));

  if (!user || user.status !== 'ACTIVE' || user.tokenVersion !== session.version) {
    res.status(401).json({ error: 'Sessão inválida ou expirada' });
    return;
  }

  const { id, name, username, email, role } = user;
  res.locals.user = { id, name, username, email, role } satisfies SessionUser;
  next();
}

/** Exige sessão e um dos perfis indicados (401 sem sessão, 403 sem permissão). */
export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) =>
    requireAuth(req, res, () => {
      if (!roles.includes((res.locals.user as SessionUser).role)) {
        res.status(403).json({ error: 'Sem permissão para esta operação' });
        return;
      }
      next();
    });
}

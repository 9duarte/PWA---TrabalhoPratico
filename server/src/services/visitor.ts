/** Sessão do visitante: não há conta, só um cookie assinado que dura 24 horas. */
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';

export const VISITOR_COOKIE = 'museu_visit';
const DURATION_MS = 24 * 60 * 60 * 1000;
// Outra chave: um cookie de visitante nunca passa por cookie da equipa
const secret = `${env.JWT_SECRET}:visitor`;

export function readVisitorId(cookies: Record<string, unknown> | undefined): string | null {
  const token = cookies?.[VISITOR_COOKIE];
  if (typeof token !== 'string') return null;
  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    return typeof payload === 'string' ? null : String(payload.sid);
  } catch {
    return null;
  }
}

/** A sessão do pedido, ou null se não existir ou já tiver expirado. */
export async function findVisitor(req: Request) {
  const id = readVisitorId(req.cookies);
  if (!id) return null;
  const session = await prisma.visitorSession.findUnique({ where: { id } });
  return session && session.expiresAt > new Date() ? session : null;
}

export async function startVisitor(res: Response) {
  const session = await prisma.visitorSession.create({
    data: { expiresAt: new Date(Date.now() + DURATION_MS) },
  });
  const token = jwt.sign({ sid: session.id }, secret, { expiresIn: DURATION_MS / 1000 });
  res.cookie(VISITOR_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/api',
    maxAge: DURATION_MS,
  });
  return session;
}

/** Exige uma visita iniciada; o id fica em res.locals.visitorId. */
export async function requireVisitor(req: Request, res: Response, next: NextFunction) {
  const session = await findVisitor(req);
  if (!session) throw new HttpError(401, 'Inicie a visita primeiro');
  res.locals.visitorId = session.id;
  next();
}

import type { CookieOptions, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const SESSION_COOKIE = 'museu_session';
const MAX_AGE_SECONDS = 8 * 60 * 60;

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.NODE_ENV === 'production',
  path: '/api',
};

export function startSession(res: Response, user: { id: number; tokenVersion: number }) {
  const token = jwt.sign({ sub: String(user.id), ver: user.tokenVersion }, env.JWT_SECRET, {
    expiresIn: MAX_AGE_SECONDS,
  });
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: MAX_AGE_SECONDS * 1000 });
}

export function endSession(res: Response) {
  res.clearCookie(SESSION_COOKIE, cookieOptions);
}

/** Devolve o conteúdo do cookie, ou null se não existir, for inválido ou tiver expirado. */
export function readSession(req: Request): { userId: number; version: number } | null {
  const token: unknown = req.cookies?.[SESSION_COOKIE];
  if (typeof token !== 'string') return null;
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof payload === 'string') return null;
    return { userId: Number(payload.sub), version: Number(payload.ver) };
  } catch {
    return null;
  }
}

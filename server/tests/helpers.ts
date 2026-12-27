import cookieParser from 'cookie-parser';
import express from 'express';
import request from 'supertest';
import { startSession } from '../src/services/session.js';

/** Cookie de uma sessão válida do utilizador 1; o perfil vem da base de dados simulada. */
export async function sessionCookie() {
  const signer = express();
  signer.use(cookieParser());
  signer.get('/', (_req, res) => {
    startSession(res, { id: 1, tokenVersion: 0 });
    res.end();
  });
  return (await request(signer).get('/')).headers['set-cookie']![0]!;
}

export const account = (role: string) => ({ id: 1, role, status: 'ACTIVE', tokenVersion: 0 });

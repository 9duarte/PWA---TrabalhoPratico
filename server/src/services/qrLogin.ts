/** Login por QR: um código de uso único, válido 60 segundos, criado por uma sessão aberta. */
import { createHash, randomBytes } from 'node:crypto';
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';

export const QR_SECONDS = 60;

// Só o resumo fica na base de dados: quem a ler não consegue usar os códigos
const hash = (code: string) => createHash('sha256').update(code).digest('hex');

export async function createQrCode(userId: number) {
  const code = randomBytes(32).toString('base64url');
  // Um código de cada vez: gerar outro anula o anterior
  await prisma.qrLogin.deleteMany({ where: { userId } });
  await prisma.qrLogin.create({
    data: { userId, codeHash: hash(code), expiresAt: new Date(Date.now() + QR_SECONDS * 1000) },
  });
  return code;
}

/** Gasta o código e devolve a conta. */
export async function useQrCode(code: string) {
  const codeHash = hash(code);
  // Marcar e verificar numa só operação: dois dispositivos não usam o mesmo código
  const { count } = await prisma.qrLogin.updateMany({
    where: { codeHash, usedAt: null, expiresAt: { gt: new Date() } },
    data: { usedAt: new Date() },
  });
  const login =
    count && (await prisma.qrLogin.findUnique({ where: { codeHash }, include: { user: true } }));
  if (!login || login.user.status !== 'ACTIVE') {
    throw new HttpError(401, 'Código inválido, já usado ou expirado');
  }
  return login.user;
}

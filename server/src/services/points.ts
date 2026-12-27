import { randomInt } from 'node:crypto';
import type { Role } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';

// Sem 0/O e 1/I/L, que se confundem ao escrever o código à mão
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const generateCode = () =>
  Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

/** Ordem e visibilidade das secções de um ponto novo (depois editadas nos layouts). */
export const defaultSections = [
  'image',
  'description',
  'gallery',
  'video',
  'documents',
  'challenges',
].map((key) => ({ key, visible: true }));

/** O Utilizador só mexe em rascunhos; um ponto arquivado tem de ser recuperado antes. */
export function assertEditable(role: Role, status: string) {
  if (status === 'ARCHIVED') throw new HttpError(409, 'Recupere o ponto antes de o editar');
  if (role === 'STAFF' && status !== 'DRAFT') {
    throw new HttpError(403, 'Só pode editar rascunhos');
  }
}

export async function assertRoomAvailable(roomId: number) {
  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room || room.status === 'ARCHIVED') throw new HttpError(400, 'Sala inexistente');
}

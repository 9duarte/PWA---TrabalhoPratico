import { randomInt } from 'node:crypto';
import type { Role } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';

// Sem 0/O e 1/I/L, que se confundem ao escrever o código à mão
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const generateCode = () =>
  Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

/** Secções da página de um ponto. A imagem principal não entra: o lugar dela é do modelo. */
export const sectionKeys = ['description', 'gallery', 'video', 'documents', 'challenges'] as const;

/** As que se podem ocultar. Sem os desafios à vista, não se conseguia concluir um percurso. */
export const optionalSections: readonly string[] = ['gallery', 'video', 'documents'];

/** Ordem e visibilidade das secções de um ponto novo (depois editadas nos layouts). */
export const defaultSections = sectionKeys.map((key) => ({ key, visible: true }));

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

/**
 * Publica ou passa a rascunho (também recupera um arquivado).
 * Um percurso que fique sem nenhum ponto publicado passa também a rascunho.
 */
export function setPointStatus(id: number, status: 'DRAFT' | 'PUBLISHED') {
  return prisma.$transaction(
    async (tx) => {
      const { count } = await tx.point.updateMany({ where: { id }, data: { status } });
      if (!count) throw new HttpError(404, 'Ponto não encontrado');
      if (status === 'PUBLISHED') return { hiddenTrails: [] };

      const emptied = await tx.trail.findMany({
        where: {
          status: 'PUBLISHED',
          points: { some: { pointId: id }, none: { point: { status: 'PUBLISHED' } } },
        },
        select: { id: true, name: true },
      });
      await tx.trail.updateMany({
        where: { id: { in: emptied.map((trail) => trail.id) } },
        data: { status: 'DRAFT' },
      });
      return { hiddenTrails: emptied.map((trail) => trail.name) };
    },
    { isolationLevel: 'Serializable' },
  );
}

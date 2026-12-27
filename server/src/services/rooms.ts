/** Regras das salas (docs/regras-negocio.md). */
import type { Prisma, Role } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';

/** Um ponto só aparece aos visitantes se ele e a sua sala estiverem publicados. */
export const visiblePoint = {
  status: 'PUBLISHED',
  room: { status: 'PUBLISHED' },
} satisfies Prisma.PointWhereInput;

/** Altera os dados da sala. O Utilizador só mexe em rascunhos. */
export async function editRoom(
  id: number,
  role: Role,
  data: { name: string; description: string },
) {
  const room = await prisma.room.findUnique({ where: { id }, select: { status: true } });
  if (!room) throw new HttpError(404, 'Sala não encontrada');
  if (role === 'STAFF' && room.status !== 'DRAFT') {
    throw new HttpError(403, 'Só pode editar rascunhos');
  }
  // O estado na condição evita editar uma sala publicada entretanto
  const { count } = await prisma.room.updateMany({ where: { id, status: room.status }, data });
  if (!count) throw new HttpError(409, 'A sala foi alterada entretanto. Tente novamente');
}

/**
 * Publica ou passa a rascunho. Ao despublicar, os pontos da sala deixam de ser visíveis;
 * um percurso que fique sem nenhum ponto visível passa também a rascunho.
 */
export function setRoomStatus(id: number, status: 'DRAFT' | 'PUBLISHED') {
  return prisma.$transaction(
    async (tx) => {
      const { count } = await tx.room.updateMany({ where: { id }, data: { status } });
      if (!count) throw new HttpError(404, 'Sala não encontrada');
      if (status === 'PUBLISHED') return { hiddenTrails: [] };

      const emptied = await tx.trail.findMany({
        where: {
          status: 'PUBLISHED',
          points: { some: { point: { roomId: id } }, none: { point: visiblePoint } },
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

/** Uma sala com pontos não se apaga, nem que estejam arquivados. */
export function deleteRoom(id: number) {
  // Serializável: um ponto criado a meio não pode ficar sem sala
  return prisma.$transaction(
    async (tx) => {
      const room = await tx.room.findUnique({
        where: { id },
        select: { imageId: true, points: { select: { status: true } } },
      });
      if (!room) throw new HttpError(404, 'Sala não encontrada');

      if (room.points.length) {
        const archived = room.points.filter((point) => point.status === 'ARCHIVED').length;
        const detail = archived ? `, ${archived} arquivado(s)` : '';
        throw new HttpError(
          409,
          `Mova primeiro os pontos desta sala para outra (${room.points.length} no total${detail})`,
        );
      }

      await tx.room.delete({ where: { id } });
      if (room.imageId) await tx.file.delete({ where: { id: room.imageId } });
    },
    { isolationLevel: 'Serializable' },
  );
}

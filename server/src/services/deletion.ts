/** Regras de eliminação (docs/regras-negocio.md). O que tem histórico arquiva-se. */
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';

export function deletePoint(id: number): Promise<'deleted' | 'archived'> {
  // Serializável: uma visita registada a meio não pode perder o ponto
  return prisma.$transaction(
    async (tx) => {
      const point = await tx.point.findUnique({
        where: { id },
        include: {
          trails: { select: { trail: { select: { name: true } } } },
          _count: { select: { visits: true } },
        },
      });
      if (!point) throw new HttpError(404, 'Ponto não encontrado');

      if (point.trails.length) {
        const names = point.trails.map(({ trail }) => trail.name).join(', ');
        throw new HttpError(409, `Retire primeiro o ponto destes percursos: ${names}`);
      }

      const answers = await tx.answer.count({ where: { challenge: { pointId: id } } });
      if (point._count.visits || answers) {
        await tx.point.update({ where: { id }, data: { status: 'ARCHIVED' } });
        return 'archived';
      }

      // Sem histórico: saem também os desafios, os ficheiros e os vídeos (estes em cascata)
      await tx.challenge.deleteMany({ where: { pointId: id } });
      await tx.file.deleteMany({ where: { pointId: id } });
      await tx.point.delete({ where: { id } });
      if (point.imageId) {
        await tx.file.deleteMany({
          where: {
            id: point.imageId,
            points: { none: {} },
            rooms: { none: {} },
            museums: { none: {} },
            products: { none: {} },
          },
        });
      }
      return 'deleted';
    },
    { isolationLevel: 'Serializable' },
  );
}

/** Um desafio já respondido fica arquivado; os pontos ganhos mantêm-se. */
export function deleteChallenge(id: number): Promise<'deleted' | 'archived'> {
  return prisma.$transaction(
    async (tx) => {
      const challenge = await tx.challenge.findUnique({
        where: { id },
        select: { _count: { select: { answers: true } } },
      });
      if (!challenge) throw new HttpError(404, 'Desafio não encontrado');

      if (challenge._count.answers) {
        await tx.challenge.update({ where: { id }, data: { status: 'ARCHIVED' } });
        return 'archived';
      }
      // As opções saem em cascata
      await tx.challenge.delete({ where: { id } });
      return 'deleted';
    },
    { isolationLevel: 'Serializable' },
  );
}

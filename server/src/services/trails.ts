/** Regras dos percursos (docs/regras-negocio.md). */
import type { Prisma, Role } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';
import { visiblePoint } from './rooms.js';

export interface TrailData {
  name: string;
  description: string;
  durationMinutes: number;
  /** Pontos pela ordem da visita. */
  pointIds: number[];
}

type Transaction = Prisma.TransactionClient;

const serializable = { isolationLevel: 'Serializable' } as const;

const inOrder = (pointIds: number[]) =>
  pointIds.map((pointId, position) => ({ pointId, position }));

async function assertPointsAvailable(tx: Transaction, pointIds: number[]) {
  const found = await tx.point.count({
    where: { id: { in: pointIds }, status: { not: 'ARCHIVED' } },
  });
  if (found !== pointIds.length) {
    throw new HttpError(400, 'O percurso inclui um ponto que não existe ou está arquivado');
  }
}

const countVisible = (tx: Transaction, trailId: number) =>
  tx.trailPoint.count({ where: { trailId, point: visiblePoint } });

export function createTrail({ pointIds, ...data }: TrailData) {
  return prisma.$transaction(async (tx) => {
    await assertPointsAvailable(tx, pointIds);
    const trail = await tx.trail.create({
      data: { ...data, points: { create: inOrder(pointIds) } },
      select: { id: true },
    });
    return trail.id;
  }, serializable);
}

/**
 * Altera os dados e substitui a sequência de pontos. As conclusões já registadas não mudam.
 * Um percurso publicado que fique sem pontos visíveis passa a rascunho.
 */
export function editTrail(id: number, role: Role, { pointIds, ...data }: TrailData) {
  return prisma.$transaction(async (tx) => {
    const trail = await tx.trail.findUnique({ where: { id }, select: { status: true } });
    if (!trail) throw new HttpError(404, 'Percurso não encontrado');
    if (trail.status === 'ARCHIVED') {
      throw new HttpError(409, 'Recupere o percurso antes de o editar');
    }
    if (role === 'STAFF' && trail.status !== 'DRAFT') {
      throw new HttpError(403, 'Só pode editar rascunhos');
    }
    await assertPointsAvailable(tx, pointIds);

    await tx.trail.update({ where: { id }, data });
    await tx.trailPoint.deleteMany({ where: { trailId: id } });
    await tx.trailPoint.createMany({
      data: inOrder(pointIds).map((point) => ({ trailId: id, ...point })),
    });

    const hidden = trail.status === 'PUBLISHED' && !(await countVisible(tx, id));
    if (hidden) await tx.trail.update({ where: { id }, data: { status: 'DRAFT' } });
    return { hidden };
  }, serializable);
}

/** Também recupera um percurso arquivado. Só se publica um percurso que os visitantes consigam fazer: com um ponto visível, pelo menos. */
export function setTrailStatus(id: number, status: 'DRAFT' | 'PUBLISHED') {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.trail.updateMany({ where: { id }, data: { status } });
    if (!count) throw new HttpError(404, 'Percurso não encontrado');
    // O erro desfaz a transação, e com ela a mudança de estado
    if (status === 'PUBLISHED' && !(await countVisible(tx, id))) {
      throw new HttpError(409, 'Junte pelo menos um ponto publicado, numa sala publicada');
    }
  }, serializable);
}

/**
 * Apaga o percurso; os pontos ficam. Se já foi concluído, ou se há visitantes a fazê-lo,
 * fica arquivado: sai do guia, mas as distinções e as estatísticas mantêm-se.
 */
export function deleteTrail(id: number): Promise<'deleted' | 'archived'> {
  // Serializável: uma conclusão registada a meio não pode perder o percurso
  return prisma.$transaction(async (tx) => {
    const trail = await tx.trail.findUnique({
      where: { id },
      select: {
        _count: {
          select: {
            completions: true,
            activeSessions: { where: { expiresAt: { gt: new Date() } } },
          },
        },
      },
    });
    if (!trail) throw new HttpError(404, 'Percurso não encontrado');

    if (trail._count.completions || trail._count.activeSessions) {
      await tx.trail.update({ where: { id }, data: { status: 'ARCHIVED' } });
      return 'archived';
    }
    await tx.trail.delete({ where: { id } });
    return 'deleted';
  }, serializable);
}

/** Progresso, pontuação e distinções de uma visita. */
import { prisma } from '../models/prisma.js';
import { visiblePoint } from './rooms.js';

/**
 * Progresso num percurso. Conta só o que o visitante ainda consegue fazer: pontos visíveis e
 * desafios publicados. Visitas feitas antes de escolher o percurso também contam.
 */
export async function trailProgress(sessionId: string, trailId: number) {
  const trail = await prisma.trail.findUnique({
    where: { id: trailId },
    select: {
      id: true,
      name: true,
      points: {
        where: { point: visiblePoint },
        orderBy: { position: 'asc' },
        select: {
          point: {
            select: {
              id: true,
              code: true,
              title: true,
              visits: { where: { sessionId }, select: { id: true } },
              challenges: {
                where: { status: 'PUBLISHED' },
                select: {
                  id: true,
                  title: true,
                  answers: { where: { sessionId }, select: { id: true } },
                },
              },
            },
          },
        },
      },
    },
  });
  if (!trail) return null;

  const points = trail.points.map(({ point }) => ({
    id: point.id,
    code: point.code,
    title: point.title,
    visited: point.visits.length > 0,
    challenges: point.challenges.map(({ id, title, answers }) => ({
      id,
      title,
      answered: answers.length > 0,
    })),
  }));
  const challenges = points.flatMap((point) => point.challenges);

  return {
    id: trail.id,
    name: trail.name,
    points,
    done:
      points.filter((point) => point.visited).length +
      challenges.filter((challenge) => challenge.answered).length,
    total: points.length + challenges.length,
  };
}

/**
 * Regista a conclusão do percurso escolhido, se já não faltar nada (certas ou erradas, as
 * respostas contam). Uma vez ganha, a distinção não se perde. Devolve o nome do percurso
 * quando é concluído agora.
 */
export async function awardCompletion(sessionId: string): Promise<string | null> {
  const session = await prisma.visitorSession.findUnique({
    where: { id: sessionId },
    select: { activeTrailId: true },
  });
  if (!session?.activeTrailId) return null;

  const progress = await trailProgress(sessionId, session.activeTrailId);
  if (!progress?.total || progress.done < progress.total) return null;

  // A chave (sessão, percurso) impede distinções repetidas
  const { count } = await prisma.trailCompletion.createMany({
    data: [{ sessionId, trailId: progress.id }],
    skipDuplicates: true,
  });
  return count ? progress.name : null;
}

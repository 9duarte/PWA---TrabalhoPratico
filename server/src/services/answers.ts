/** Resposta a um desafio: só a primeira conta e a validação é sempre no servidor. */
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';
import { visiblePoint } from './rooms.js';

/** Um desafio que o visitante pode ver: publicado, num ponto visível. */
export const visibleChallenge = (id: number) => ({
  id,
  status: 'PUBLISHED' as const,
  point: visiblePoint,
});

export async function answerChallenge(sessionId: string, challengeId: number, optionId: number) {
  try {
    await prisma.$transaction(
      async (tx) => {
        const challenge = await tx.challenge.findFirst({
          where: visibleChallenge(challengeId),
          include: { options: true },
        });
        if (!challenge) throw new HttpError(404, 'Desafio não encontrado');
        const option = challenge.options.find((o) => o.id === optionId);
        if (!option) throw new HttpError(400, 'Opção inválida');

        // A chave (sessão, desafio) impede pontuar duas vezes, mesmo com pedidos em simultâneo
        await tx.answer.create({
          data: {
            sessionId,
            challengeId,
            optionId,
            correct: option.isCorrect,
            pointsAwarded: option.isCorrect ? challenge.score : 0,
          },
        });
      },
      { isolationLevel: 'Serializable' },
    );
  } catch (err) {
    if ((err as { code?: string }).code === 'P2002') {
      throw new HttpError(409, 'Já respondeu a este desafio');
    }
    throw err;
  }
}

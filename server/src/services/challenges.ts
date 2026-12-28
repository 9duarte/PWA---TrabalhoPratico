/** Regras dos desafios (docs/regras-negocio.md). */
import type { Role } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';

export interface ChallengeData {
  title: string;
  question: string;
  explanation: string | null;
  score: number;
  pointId: number;
  options: string[];
  correctIndex: number;
}

const serializable = { isolationLevel: 'Serializable' } as const;

const optionRows = ({ options, correctIndex }: ChallengeData) =>
  options.map((text, position) => ({ text, position, isCorrect: position === correctIndex }));

export function createChallenge(data: ChallengeData) {
  const { title, question, explanation, score, pointId } = data;
  return prisma.$transaction(async (tx) => {
    const point = await tx.point.findUnique({ where: { id: pointId }, select: { status: true } });
    if (!point || point.status === 'ARCHIVED') throw new HttpError(400, 'Ponto inexistente');
    const challenge = await tx.challenge.create({
      data: {
        title,
        question,
        explanation,
        score,
        pointId,
        options: { create: optionRows(data) },
      },
      select: { id: true },
    });
    return challenge.id;
  }, serializable);
}

/**
 * Um desafio já respondido só deixa mudar o título e a explicação: mudar a pergunta, as
 * opções, a resposta, os pontos ou o ponto alteraria o significado de respostas já dadas.
 */
export function editChallenge(id: number, role: Role, data: ChallengeData) {
  const { title, question, explanation, score, pointId } = data;
  return prisma.$transaction(async (tx) => {
    const current = await tx.challenge.findUnique({
      where: { id },
      include: { options: { orderBy: { position: 'asc' } }, _count: { select: { answers: true } } },
    });
    if (!current) throw new HttpError(404, 'Desafio não encontrado');
    if (current.status === 'ARCHIVED') {
      throw new HttpError(409, 'Recupere o desafio antes de o editar');
    }
    if (role === 'STAFF' && current.status !== 'DRAFT') {
      throw new HttpError(403, 'Só pode editar rascunhos');
    }

    if (current._count.answers) {
      const locked =
        current.question !== question ||
        current.score !== score ||
        current.pointId !== pointId ||
        JSON.stringify(current.options.map((o) => [o.text, o.isCorrect])) !==
          JSON.stringify(optionRows(data).map((o) => [o.text, o.isCorrect]));
      if (locked) {
        throw new HttpError(
          409,
          'Já tem respostas: só pode mudar o título e a explicação. Arquive-o e crie outro',
        );
      }
      await tx.challenge.update({ where: { id }, data: { title, explanation } });
      return;
    }

    const point = await tx.point.findUnique({ where: { id: pointId }, select: { status: true } });
    if (!point || point.status === 'ARCHIVED') throw new HttpError(400, 'Ponto inexistente');
    await tx.challengeOption.deleteMany({ where: { challengeId: id } });
    await tx.challenge.update({
      where: { id },
      data: {
        title,
        question,
        explanation,
        score,
        pointId,
        options: { create: optionRows(data) },
      },
    });
  }, serializable);
}

import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  challenge: { findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() },
  challengeOption: { deleteMany: vi.fn() },
  point: { findUnique: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { editChallenge } = await import('../src/services/challenges.js');
const { deleteChallenge } = await import('../src/services/deletion.js');

const data = {
  title: 'Novo título',
  question: 'Quem?',
  explanation: null,
  score: 10,
  pointId: 1,
  options: ['A', 'B'],
  correctIndex: 0,
};
const stored = {
  status: 'PUBLISHED',
  question: 'Quem?',
  score: 10,
  pointId: 1,
  options: [
    { text: 'A', isCorrect: true },
    { text: 'B', isCorrect: false },
  ],
  _count: { answers: 3 },
};

beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
  db.challenge.findUnique.mockResolvedValue(stored);
});

describe('desafio já respondido', () => {
  it('deixa mudar o título', async () => {
    await editChallenge(5, 'MANAGER', data);
    expect(db.challenge.update).toHaveBeenCalledWith({
      where: { id: 5 },
      data: { title: 'Novo título', explanation: null },
    });
  });

  it.each([
    { score: 20 },
    { correctIndex: 1 },
    { options: ['A', 'C'] },
    { question: 'Outra?' },
    { pointId: 2 },
  ])('bloqueia %o', async (change) => {
    await expect(editChallenge(5, 'MANAGER', { ...data, ...change })).rejects.toThrow('respostas');
    expect(db.challenge.update).not.toHaveBeenCalled();
  });

  it('é arquivado em vez de apagado', async () => {
    expect(await deleteChallenge(5)).toBe('archived');
    expect(db.challenge.delete).not.toHaveBeenCalled();
  });
});

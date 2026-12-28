import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  challenge: { findFirst: vi.fn() },
  answer: { create: vi.fn(), findUnique: vi.fn() },
  visitorSession: { findUnique: vi.fn(), create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { app } = await import('../src/app.js');
const { answerChallenge } = await import('../src/services/answers.js');

const challenge = {
  id: 5,
  score: 10,
  explanation: 'Porque sim',
  options: [
    { id: 1, text: 'A', isCorrect: true },
    { id: 2, text: 'B', isCorrect: false },
  ],
};

beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
  db.challenge.findFirst.mockResolvedValue(challenge);
});

describe('pontuação', () => {
  it.each([
    [1, 10],
    [2, 0],
  ])('a opção %i vale %i pontos, calculados no servidor', async (optionId, points) => {
    await answerChallenge('s', 5, optionId);
    expect(db.answer.create.mock.calls[0]![0].data.pointsAwarded).toBe(points);
  });

  it('uma segunda resposta não pontua', async () => {
    db.answer.create.mockRejectedValue(Object.assign(new Error('unique'), { code: 'P2002' }));
    await expect(answerChallenge('s', 5, 1)).rejects.toMatchObject({ status: 409 });
  });

  it('recusa uma opção de outro desafio', async () => {
    await expect(answerChallenge('s', 5, 99)).rejects.toMatchObject({ status: 400 });
    expect(db.answer.create).not.toHaveBeenCalled();
  });

  it('antes de responder não se envia a resposta certa nem a explicação', async () => {
    const res = await request(app).get('/api/guide/challenges/5');
    expect(res.body.result).toBeNull();
    expect(JSON.stringify(res.body)).not.toMatch(/isCorrect|correctOptionId|Porque sim/);
  });
});

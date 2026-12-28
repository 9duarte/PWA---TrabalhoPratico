import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  trail: { findUnique: vi.fn() },
  visitorSession: { findUnique: vi.fn() },
  trailCompletion: { createMany: vi.fn() },
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { awardCompletion } = await import('../src/services/progress.js');

const point = (visited: boolean, answered?: boolean) => ({
  point: {
    id: 1,
    code: 'A',
    title: 'A',
    visits: visited ? [{ id: 1 }] : [],
    challenges:
      answered === undefined ? [] : [{ id: 2, title: 'D', answers: answered ? [{ id: 3 }] : [] }],
  },
});
const trail = (...points: object[]) =>
  db.trail.findUnique.mockResolvedValue({ id: 9, name: 'Destaques', points });

beforeEach(() => {
  vi.resetAllMocks();
  db.visitorSession.findUnique.mockResolvedValue({ activeTrailId: 9 });
  db.trailCompletion.createMany.mockResolvedValue({ count: 1 });
});

describe('distinção de um percurso', () => {
  it.each([
    ['falta visitar um ponto', [point(true), point(false)]],
    ['falta responder a um desafio', [point(true, false)]],
    ['o percurso não tem pontos visíveis', []],
  ])('não é atribuída se %s', async (_case, points) => {
    trail(...points);
    expect(await awardCompletion('s')).toBeNull();
    expect(db.trailCompletion.createMany).not.toHaveBeenCalled();
  });

  it('é atribuída quando não falta nada', async () => {
    trail(point(true, true), point(true));
    expect(await awardCompletion('s')).toBe('Destaques');
  });

  it('não se repete', async () => {
    trail(point(true));
    db.trailCompletion.createMany.mockResolvedValue({ count: 0 });
    expect(await awardCompletion('s')).toBeNull();
  });
});

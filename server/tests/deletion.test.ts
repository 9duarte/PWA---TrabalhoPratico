import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  point: { findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() },
  answer: { count: vi.fn() },
  challenge: { deleteMany: vi.fn() },
  file: { deleteMany: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { deletePoint } = await import('../src/services/deletion.js');

const point = { id: 7, imageId: null, trails: [], _count: { visits: 0 } };

beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
  db.point.findUnique.mockResolvedValue(point);
  db.answer.count.mockResolvedValue(0);
});

describe('apagar um ponto', () => {
  it('é bloqueado se estiver num percurso', async () => {
    db.point.findUnique.mockResolvedValue({ ...point, trails: [{ trail: { name: 'Destaques' } }] });
    await expect(deletePoint(7)).rejects.toThrow('Destaques');
    expect(db.point.delete).not.toHaveBeenCalled();
    expect(db.point.update).not.toHaveBeenCalled();
  });

  it.each([
    { visits: 2, answers: 0 },
    { visits: 0, answers: 1 },
  ])('arquiva se tiver histórico (%o)', async ({ visits, answers }) => {
    db.point.findUnique.mockResolvedValue({ ...point, _count: { visits } });
    db.answer.count.mockResolvedValue(answers);
    expect(await deletePoint(7)).toBe('archived');
    expect(db.point.delete).not.toHaveBeenCalled();
    expect(db.challenge.deleteMany).not.toHaveBeenCalled();
  });

  it('sem histórico apaga também desafios e ficheiros', async () => {
    expect(await deletePoint(7)).toBe('deleted');
    expect(db.challenge.deleteMany).toHaveBeenCalledWith({ where: { pointId: 7 } });
    expect(db.file.deleteMany).toHaveBeenCalledWith({ where: { pointId: 7 } });
    expect(db.point.delete).toHaveBeenCalled();
  });
});

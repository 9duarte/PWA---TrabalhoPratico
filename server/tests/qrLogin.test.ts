import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  qrLogin: { deleteMany: vi.fn(), create: vi.fn(), updateMany: vi.fn(), findUnique: vi.fn() },
}));
vi.mock('../src/models/prisma.js', () => ({ prisma: db }));

const { createQrCode, useQrCode } = await import('../src/services/qrLogin.js');

beforeEach(() => vi.resetAllMocks());

describe('login por QR', () => {
  it('guarda só o resumo do código, válido 60 segundos, e anula o anterior', async () => {
    const code = await createQrCode(1);
    const { data } = db.qrLogin.create.mock.calls[0]![0];
    expect(data.codeHash).not.toContain(code);
    expect(data.expiresAt.getTime() - Date.now()).toBeLessThanOrEqual(60_000);
    expect(db.qrLogin.deleteMany).toHaveBeenCalledWith({ where: { userId: 1 } });
  });

  it('recusa um código usado ou expirado', async () => {
    db.qrLogin.updateMany.mockResolvedValue({ count: 0 });
    await expect(useQrCode('x')).rejects.toMatchObject({ status: 401 });
    expect(db.qrLogin.updateMany.mock.calls[0]![0].where).toMatchObject({ usedAt: null });
  });

  it('recusa uma conta desativada', async () => {
    db.qrLogin.updateMany.mockResolvedValue({ count: 1 });
    db.qrLogin.findUnique.mockResolvedValue({ user: { status: 'INACTIVE' } });
    await expect(useQrCode('x')).rejects.toMatchObject({ status: 401 });
  });
});

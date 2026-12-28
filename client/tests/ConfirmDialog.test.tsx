import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from '../src/components/ConfirmDialog';

beforeAll(() => {
  // O jsdom pode não implementar showModal() e close()
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(cleanup);

function open(onConfirm: () => Promise<void>) {
  const onClose = vi.fn();
  render(
    <ConfirmDialog
      title="Apagar sala?"
      text="Não pode ser desfeito."
      onConfirm={onConfirm}
      onClose={onClose}
    />,
  );
  return onClose;
}

describe('ConfirmDialog', () => {
  it('cancelar não executa a ação', () => {
    const onConfirm = vi.fn(async () => {});
    const onClose = open(onConfirm);
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onClose).toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('confirmar executa a ação e fecha', async () => {
    const onConfirm = vi.fn(async () => {});
    const onClose = open(onConfirm);
    fireEvent.click(screen.getByRole('button', { name: 'Apagar' }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('se falhar, mostra o erro e continua aberto', async () => {
    const onClose = open(async () => {
      throw new Error('A sala tem pontos');
    });
    fireEvent.click(screen.getByRole('button', { name: 'Apagar' }));
    expect((await screen.findByRole('alert')).textContent).toBe('A sala tem pontos');
    expect(onClose).not.toHaveBeenCalled();
  });
});

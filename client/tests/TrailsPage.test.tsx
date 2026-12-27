import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, type Auth, type Role } from '../src/contexts/AuthContext';
import TrailsPage from '../src/pages/backoffice/TrailsPage';

const base = { description: 'x', durationMinutes: 30, points: [] };
const trails = [
  { ...base, id: 1, name: 'Destaques', status: 'PUBLISHED' },
  { ...base, id: 2, name: 'Antigo', status: 'ARCHIVED' },
];
const fetchMock = vi.fn();

beforeEach(() => {
  // O jsdom pode não implementar showModal() e close()
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (_url: string, { method }: RequestInit) => {
    const bodies: Record<string, object> = {
      GET: { items: trails, total: 2, page: 1, pageSize: 10 },
      DELETE: { result: 'archived' },
      PATCH: { warnings: [] },
    };
    return new Response(JSON.stringify(bodies[method!]));
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function open(role: Role) {
  render(
    <AuthContext value={{ user: { id: 1, name: 'Ana', role } } as Auth}>
      <TrailsPage />
    </AuthContext>,
  );
  await screen.findByText('Antigo');
}

describe('página dos percursos', () => {
  it('avisa quando o percurso ficou arquivado em vez de apagado', async () => {
    await open('MANAGER');
    fireEvent.click(screen.getByRole('button', { name: 'Apagar Destaques' }));
    fireEvent.click(screen.getByRole('button', { name: 'Apagar' }));
    expect(await screen.findByText('Tem histórico: foi arquivado')).toBeTruthy();
  });

  it('um arquivado só se pode recuperar, e volta como rascunho', async () => {
    await open('MANAGER');
    const buttons = screen.getAllByRole('button', { name: /Antigo/ });
    expect(buttons.map((button) => button.textContent)).toEqual(['Recuperar']);

    fireEvent.click(buttons[0]!);
    expect(await screen.findByText('Recuperado como rascunho')).toBeTruthy();
    const patch = fetchMock.mock.calls.find(([, options]) => options.method === 'PATCH')!;
    expect(patch[0]).toBe('/api/trails/2/status');
    expect(JSON.parse(patch[1].body)).toEqual({ status: 'DRAFT' });
  });

  it('o Utilizador não recupera', async () => {
    await open('STAFF');
    expect(screen.queryByRole('button', { name: /Antigo|Destaques/ })).toBeNull();
  });
});

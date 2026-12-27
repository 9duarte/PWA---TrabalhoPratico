import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, type Auth, type Role } from '../src/contexts/AuthContext';
import RoomsPage from '../src/pages/backoffice/RoomsPage';

const rooms = [
  { id: 1, name: 'Sala Azul', description: 'a', status: 'PUBLISHED', _count: { points: 2 } },
  { id: 2, name: 'Sala Verde', description: 'b', status: 'DRAFT', _count: { points: 0 } },
];
const fetchMock = vi.fn();
const sent = (method: string) =>
  fetchMock.mock.calls.filter(([, options]) => options.method === method);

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
    if (method === 'DELETE') {
      return new Response(JSON.stringify({ error: 'Mova primeiro os pontos' }), { status: 409 });
    }
    const body =
      method === 'GET'
        ? { items: rooms, total: 2, page: 1, pageSize: 10 }
        : { warnings: ['O percurso "Destaques" passou a rascunho'] };
    return new Response(JSON.stringify(body));
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function open(role: Role) {
  const auth = { user: { id: 1, name: 'Ana', role } } as Auth;
  render(
    <AuthContext value={auth}>
      <RoomsPage />
    </AuthContext>,
  );
  await screen.findByText('Sala Azul');
}

const buttonNames = () =>
  within(screen.getByRole('table'))
    .getAllByRole('button', { name: /Sala/ })
    .map((button) => button.getAttribute('aria-label'));

describe('página das salas', () => {
  it('o Utilizador só edita rascunhos', async () => {
    await open('STAFF');
    expect(buttonNames()).toEqual(['Editar Sala Verde']);
  });

  it('o Gestor publica, despublica e apaga', async () => {
    await open('MANAGER');
    expect(buttonNames()).toEqual([
      'Editar Sala Azul',
      'Despublicar Sala Azul',
      'Apagar Sala Azul',
      'Editar Sala Verde',
      'Publicar Sala Verde',
      'Apagar Sala Verde',
    ]);
  });

  it('despublicar pede confirmação e mostra os avisos', async () => {
    await open('MANAGER');
    fireEvent.click(screen.getByRole('button', { name: 'Despublicar Sala Azul' }));
    expect(sent('PATCH')).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: 'Despublicar' }));
    expect(await screen.findByText(/Destaques/)).toBeTruthy();
    expect(sent('PATCH')[0]![0]).toBe('/api/rooms/1/status');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('se não puder apagar, explica porquê na janela', async () => {
    await open('MANAGER');
    fireEvent.click(screen.getByRole('button', { name: 'Apagar Sala Azul' }));
    fireEvent.click(screen.getByRole('button', { name: 'Apagar' }));
    const dialog = screen.getByRole('dialog');
    expect((await within(dialog).findByRole('alert')).textContent).toBe('Mova primeiro os pontos');
  });

  it('cria uma sala', async () => {
    await open('STAFF');
    fireEvent.click(screen.getByRole('button', { name: 'Nova sala' }));
    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Sala Nova' } });
    fireEvent.change(screen.getByLabelText('Descrição'), { target: { value: 'Texto' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    await vi.waitFor(() => expect(sent('POST')).toHaveLength(1));
    expect(JSON.parse(sent('POST')[0]![1].body)).toEqual({
      name: 'Sala Nova',
      description: 'Texto',
    });
  });
});

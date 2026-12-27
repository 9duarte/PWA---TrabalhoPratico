import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from '../src/components/DataTable';
import { useList } from '../src/hooks/useList';

interface Room {
  id: number;
  name: string;
}

function Rooms() {
  const list = useList<Room>('/rooms', 'name');
  return (
    <DataTable
      list={list}
      columns={[
        { title: 'Nome', sort: 'name', render: (room) => room.name },
        { title: 'Ações', render: () => 'Editar' },
      ]}
      filters={[
        { name: 'status', label: 'Estado', empty: 'Todos', options: { DRAFT: 'Rascunho' } },
      ]}
    />
  );
}

let fetchMock: ReturnType<typeof vi.fn>;

const lastQuery = () => {
  const url = fetchMock.mock.lastCall![0] as string;
  return Object.fromEntries(new URL(url, 'http://localhost').searchParams);
};

const respond = (items: Room[], total = items.length) =>
  fetchMock.mockImplementation(
    async () => new Response(JSON.stringify({ items, total, page: 1, pageSize: 10 })),
  );

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('DataTable', () => {
  it('mostra o carregamento e depois as linhas', async () => {
    respond([{ id: 1, name: 'Sala Azul' }]);
    render(<Rooms />);
    expect(screen.getByRole('status')).toBeTruthy();
    expect(await screen.findByText('Sala Azul')).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
    expect(lastQuery()).toEqual({ page: '1', sort: 'name', order: 'asc' });
  });

  it('ordena pelo título e inverte ao segundo clique', async () => {
    respond([{ id: 1, name: 'Sala Azul' }]);
    render(<Rooms />);
    fireEvent.click(await screen.findByRole('button', { name: 'Nome' }));
    await waitFor(() => expect(lastQuery().order).toBe('desc'));
    const header = screen.getByRole('columnheader', { name: 'Nome' });
    expect(header.getAttribute('aria-sort')).toBe('descending');
    expect(screen.queryByRole('button', { name: 'Ações' })).toBeNull();
  });

  it('pesquisar e filtrar volta à primeira página', async () => {
    respond([{ id: 1, name: 'Sala Azul' }], 25);
    render(<Rooms />);
    fireEvent.click(await screen.findByRole('button', { name: 'Seguinte' }));
    await waitFor(() => expect(lastQuery().page).toBe('2'));

    fireEvent.change(screen.getByLabelText('Pesquisar'), { target: { value: 'azul' } });
    fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'DRAFT' } });
    await waitFor(() =>
      expect(lastQuery()).toMatchObject({ page: '1', search: 'azul', status: 'DRAFT' }),
    );
  });

  it('avisa quando não há resultados', async () => {
    respond([]);
    render(<Rooms />);
    expect(await screen.findByText('Sem resultados.')).toBeTruthy();
  });

  it('mostra o erro da API', async () => {
    fetchMock.mockImplementation(
      async () => new Response(JSON.stringify({ error: 'Erro interno' }), { status: 500 }),
    );
    render(<Rooms />);
    expect((await screen.findByRole('alert')).textContent).toBe('Erro interno');
    expect(screen.queryByRole('status')).toBeNull();
  });
});

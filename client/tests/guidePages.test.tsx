import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

const point = (id: number, title: string, visited = false) => ({
  id,
  title,
  visited,
  code: `COD${id}`,
  category: 'PAINTING',
  imageId: null,
  room: { name: 'Sala Azul' },
});
const trail = {
  id: 1,
  name: 'Destaques',
  description: 'A não perder.',
  durationMinutes: 45,
  points: [point(1, 'Vaso', true), point(2, 'Quadro')],
};

let following: boolean;
const fetchMock = vi.fn(async (url: string, options?: RequestInit): Promise<Response> => {
  if (options?.method === 'PUT') following = true;
  const path = url.split('?')[0]!;
  const bodies: Record<string, object> = {
    '/api/museum': {
      museum: {
        name: 'Museu Exemplo',
        description: 'História.',
        email: 'geral@museu.pt',
        phone: '255 000 000',
        openingHours: '10h às 18h',
        image: null,
      },
    },
    '/api/guide/rooms': {
      rooms: [{ id: 4, name: 'Sala Azul', description: 'x', pointCount: 1 }],
    },
    '/api/guide/rooms/4': { room: { name: 'Sala Azul', description: 'x', points: trail.points } },
    '/api/guide/trails/1': {
      trail,
      active: following,
      progress: following ? { done: 1, total: 3 } : null,
    },
    '/api/visit/trail': { completed: null },
  };
  return new Response(JSON.stringify(bodies[path] ?? { error: 'Não encontrado' }), {
    status: bodies[path] ? 200 : 404,
  });
});

const visit = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

beforeEach(() => {
  following = false;
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('guia', () => {
  it('a página inicial apresenta o museu e os contactos', async () => {
    visit('/');
    expect(await screen.findByRole('heading', { name: 'Museu Exemplo' })).toBeTruthy();
    expect(screen.getByRole('link', { name: '255 000 000' }).getAttribute('href')).toBe(
      'tel:255000000',
    );
  });

  it('das salas chega-se à sala e aos seus pontos', async () => {
    visit('/salas');
    fireEvent.change(screen.getByLabelText('Pesquisar'), { target: { value: 'azul' } });
    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([url]) => url === '/api/guide/rooms?search=azul')).toBe(
        true,
      ),
    );
    fireEvent.click(await screen.findByRole('link', { name: /Sala Azul/ }));
    const link = await screen.findByRole('link', { name: /Vaso/ });
    expect(link.getAttribute('href')).toBe('/p/COD1');
  });

  it('seguir um percurso mostra o progresso', async () => {
    visit('/percursos/1');
    fireEvent.click(await screen.findByRole('button', { name: 'Seguir este percurso' }));
    expect(await screen.findByText(/1 de 3/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Seguir este percurso' })).toBeNull();
    const [, options] = fetchMock.mock.calls.find(([url]) => url === '/api/visit/trail')!;
    expect(JSON.parse(options!.body as string)).toEqual({ trailId: 1 });
    expect(screen.getByRole('link', { name: /1\. Vaso/ }).textContent).toContain('Visitado');
    expect(screen.getByRole('link', { name: /2\. Quadro/ }).textContent).not.toContain('Visitado');
  });
});

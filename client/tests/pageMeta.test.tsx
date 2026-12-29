import { act, cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter, useNavigate, type NavigateFunction, type RouteObject } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { backofficeRoutes } from '../src/backofficeRoutes';
import { guideRoutes } from '../src/guideRoutes';
import { DEFAULT_DESCRIPTION, pageMeta } from '../src/pageMeta';

const paths = (routes: RouteObject[]): string[] =>
  routes.flatMap((route) => [...(route.path ? [route.path] : []), ...paths(route.children ?? [])]);

let navigate: NavigateFunction;
function Navigator() {
  navigate = useNavigate();
  return null;
}
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <Navigator />
    </MemoryRouter>,
  );
const description = () =>
  document.querySelector('meta[name="description"]')!.getAttribute('content')!;

beforeEach(() => {
  document.head.innerHTML = '<meta name="description" content="">';
  const room = { name: 'Sala Azul', description: `Azulejos\n${'antigos '.repeat(40)}`, points: [] };
  vi.stubGlobal('fetch', async (url: string) =>
    url === '/api/guide/rooms/4'
      ? new Response(JSON.stringify({ room }))
      : new Response(JSON.stringify({ error: 'Não encontrado' }), { status: 404 }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('títulos e descrições', () => {
  it('todas as páginas têm um título, e nenhum se repete', () => {
    expect(Object.keys(pageMeta).sort()).toEqual(
      [...paths(guideRoutes), ...paths(backofficeRoutes)].sort(),
    );
    const titles = Object.values(pageMeta).map((meta) => meta.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('usa o nome da sala e, ao sair, volta aos da página', async () => {
    open('/salas/4');
    expect(document.title).toBe('Sala | Guia do Museu');
    await waitFor(() => expect(document.title).toBe('Sala Azul | Guia do Museu'));
    expect(description()).toMatch(/^Azulejos antigos .*antigos…$/);
    expect(description().length).toBeLessThanOrEqual(156);

    act(() => void navigate('/loja'));
    expect(document.title).toBe('Loja do museu | Guia do Museu');
    expect(description()).toBe(pageMeta['/loja']!.description);
  });

  it('um endereço que não existe também tem título', () => {
    open('/nada');
    expect(document.title).toBe('Página não encontrada | Guia do Museu');
    expect(description()).toBe(DEFAULT_DESCRIPTION);
  });
});

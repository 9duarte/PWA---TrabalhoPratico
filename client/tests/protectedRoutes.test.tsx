import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import type { Role } from '../src/contexts/AuthContext';

function visit(path: string, role?: Role) {
  const body = role ? { user: { id: 1, name: 'Ana', role } } : { error: 'Sem sessão' };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      // As listagens das páginas respondem vazias
      const data =
        url === '/api/auth/me' ? body : { items: [], rooms: [], total: 0, page: 1, pageSize: 10 };
      return new Response(JSON.stringify(data), { status: role ? 200 : 401 });
    }),
  );
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const heading = (name: string) => screen.findByRole('heading', { name });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('rotas protegidas', () => {
  it('sem sessão vai para o login', async () => {
    visit('/admin/utilizadores');
    expect(await heading('Acesso ao backoffice')).toBeTruthy();
  });

  it.each<Role>(['MANAGER', 'STAFF'])('%s não gere utilizadores', async (role) => {
    visit('/admin/utilizadores', role);
    expect(await heading('Sem permissão')).toBeTruthy();
  });

  it('o Utilizador entra nos pontos em vez do dashboard', async () => {
    visit('/admin', 'STAFF');
    expect(await screen.findByRole('heading', { name: /pontos/i })).toBeTruthy();
  });
});

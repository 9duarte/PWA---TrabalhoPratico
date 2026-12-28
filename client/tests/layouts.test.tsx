import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import type { Role } from '../src/contexts/AuthContext';

function visit(path: string, role: Role = 'ADMIN') {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      // Só a sessão devolve o utilizador; as listagens respondem vazias
      const body =
        url === '/api/auth/me'
          ? { user: { id: 1, name: 'Ana', role } }
          : { items: [], total: 0, page: 1, pageSize: 10 };
      return new Response(JSON.stringify(body));
    }),
  );
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const isDark = () => document.documentElement.classList.contains('dark');

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('menu do backoffice', () => {
  const links = async () => {
    const menu = await screen.findByRole('navigation', { name: 'Menu do backoffice' });
    return within(menu)
      .getAllByRole('link')
      .map((link) => link.textContent);
  };

  it('o Administrador vê tudo', async () => {
    visit('/admin/salas', 'ADMIN');
    expect(await links()).toHaveLength(13);
  });

  it('o Gestor não vê museu nem contas', async () => {
    visit('/admin/salas', 'MANAGER');
    const texts = await links();
    expect(texts).toContain('Encomendas');
    expect(texts).not.toContain('Museu');
    expect(texts).not.toContain('Funcionários');
    expect(texts).not.toContain('Pedidos de acesso');
  });

  it('o Utilizador só vê conteúdos e conversas', async () => {
    visit('/admin/salas', 'STAFF');
    expect(await links()).toEqual([
      'Salas',
      'Pontos de interesse',
      'Percursos',
      'Desafios',
      'Modelos de apresentação',
      'Conversas',
    ]);
  });
});

describe('guia', () => {
  it('navega pela barra inferior', () => {
    visit('/');
    fireEvent.click(screen.getByRole('link', { name: 'Mais' }));
    expect(screen.getByRole('heading', { name: 'Mais' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Loja do museu' })).toBeTruthy();
  });
});

describe('tema', () => {
  it('muda e fica guardado', () => {
    visit('/');
    expect(isDark()).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Tema escuro' }));
    expect(isDark()).toBe(true);

    // Voltar a abrir a aplicação
    cleanup();
    document.documentElement.classList.remove('dark');
    visit('/');
    expect(isDark()).toBe(true);
    expect(screen.getByRole('button', { name: 'Tema claro' })).toBeTruthy();
  });
});

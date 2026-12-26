import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

afterEach(cleanup);

describe('rotas', () => {
  it('mostra o guia na raiz', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Museu' })).toBeTruthy();
  });

  it('mostra 404 num endereço desconhecido', () => {
    renderAt('/nao-existe');
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeTruthy();
  });
});

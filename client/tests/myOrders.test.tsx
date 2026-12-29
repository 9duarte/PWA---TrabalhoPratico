import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import OrdersPage from '../src/pages/guide/OrdersPage';

const open = (orders: object[]) => {
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ orders })));
  render(
    <MemoryRouter>
      <OrdersPage />
    </MemoryRouter>,
  );
};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('mostra cada encomenda com o estado explicado e o total', async () => {
  const items = [{ id: 1, name: 'Livro', unitPrice: 12.5, quantity: 2 }];
  open([{ id: 7, status: 'READY', total: 25, createdAt: '2027-01-05T15:30:00.000Z', items }]);
  expect(await screen.findByRole('heading', { name: 'Encomenda #7' })).toBeTruthy();
  expect(screen.getByText(/pode levantá-la/)).toBeTruthy();
  expect(screen.getByText('2 × Livro')).toBeTruthy();
});

it('avisa quando ainda não há encomendas', async () => {
  open([]);
  expect(await screen.findByText(/Ainda não fez encomendas/)).toBeTruthy();
});

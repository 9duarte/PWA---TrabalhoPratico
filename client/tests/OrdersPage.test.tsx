import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import OrdersPage from '../src/pages/backoffice/OrdersPage';

const order = {
  id: 128,
  customerName: 'Ana Silva',
  email: 'ana@example.com',
  total: 25,
  createdAt: '2027-01-05T15:30:00.000Z',
  items: [{ id: 1, name: 'Livro', unitPrice: 12.5, quantity: 2 }],
};
let status: string;
const fetchMock = vi.fn(async (_url: string, options?: RequestInit): Promise<Response> => {
  if (options?.method === 'PATCH') {
    status = JSON.parse(options.body as string).status;
    return new Response(JSON.stringify({ order: { ...order, status } }));
  }
  const items = [{ ...order, status }];
  return new Response(JSON.stringify({ items, total: 1, page: 1, pageSize: 10 }));
});
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  status = 'CONFIRMED';
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('mostra o detalhe e só oferece o passo seguinte, até à entrega', async () => {
  render(<OrdersPage />);
  fireEvent.click(await screen.findByRole('button', { name: 'Consultar encomenda 128' }));
  expect(screen.getByText('2 × Livro')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Marcar como entregue' })).toBeNull();

  click('Marcar como pronta');
  expect(status).toBe('CONFIRMED');
  click('Confirmar');
  fireEvent.click(await screen.findByRole('button', { name: 'Marcar como entregue' }));
  click('Confirmar');
  expect(await screen.findByRole('heading', { name: 'Encomenda #128: entregue' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /Marcar/ })).toBeNull();
});

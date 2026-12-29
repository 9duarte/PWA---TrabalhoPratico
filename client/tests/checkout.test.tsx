import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from '../src/App';

let price: number;
let conflict: boolean;
const fetchMock = vi.fn(async (_url: string, options?: RequestInit): Promise<Response> => {
  if (options?.method !== 'POST') {
    const product = { id: 3, name: 'Livro', price, stock: 5, category: 'BOOKS', image: null };
    return new Response(JSON.stringify({ products: [product] }));
  }
  if (conflict) {
    conflict = false;
    price = 12;
    return new Response(JSON.stringify({ error: 'Os preços mudaram' }), { status: 409 });
  }
  const order = { id: 128, customerName: 'Ana', total: price * 2, items: [] };
  return new Response(JSON.stringify({ order }), { status: 201 });
});
const sent = () =>
  fetchMock.mock.calls
    .filter(([, options]) => options?.method === 'POST')
    .map(([, options]) => JSON.parse(options!.body as string));

beforeEach(async () => {
  price = 10;
  conflict = false;
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
  localStorage.setItem('cart', '[{"id":3,"quantity":2}]');
  render(
    <MemoryRouter initialEntries={['/finalizar']}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Ana' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ana@example.com' } });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('confirma a encomenda e esvazia o carrinho', async () => {
  fireEvent.click(screen.getByRole('button', { name: /Pagar 20,00/ }));
  expect(await screen.findByText('Encomenda #128 confirmada')).toBeTruthy();
  expect(sent()).toEqual([
    {
      customerName: 'Ana',
      email: 'ana@example.com',
      items: [{ id: 3, quantity: 2 }],
      total: 20,
    },
  ]);
  expect(localStorage.getItem('cart')).toBe('[]');
});

it('se o preço mudou, mostra o novo total e só compra ao confirmar outra vez', async () => {
  conflict = true;
  fireEvent.click(screen.getByRole('button', { name: /Pagar 20,00/ }));
  const retry = await screen.findByRole('button', { name: /Pagar 24,00/ });
  expect(screen.getByRole('alert').textContent).toBe('Os preços mudaram');
  expect(localStorage.getItem('cart')).toContain('"id":3');
  fireEvent.click(retry);
  expect(await screen.findByText('Encomenda #128 confirmada')).toBeTruthy();
  expect(sent()[1].total).toBe(24);
});

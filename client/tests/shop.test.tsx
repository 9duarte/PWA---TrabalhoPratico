import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

const book = {
  id: 3,
  name: 'Livro',
  description: 'Catálogo.',
  category: 'BOOKS',
  price: 12.5,
  stock: 2,
  image: null,
};
let products: (typeof book)[];
const fetchMock = vi.fn(async (url: string): Promise<Response> => {
  const { pathname, searchParams } = new URL(url, 'http://localhost');
  const ids = searchParams.get('ids')?.split(',');
  const found = products.filter((product) => !ids || ids.includes(String(product.id)));
  if (pathname === '/api/guide/products') return new Response(JSON.stringify({ products: found }));
  return new Response(JSON.stringify({ product: products[0] }));
});

const visit = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const saveCart = (text: string) => localStorage.setItem('cart', text);
const savedCart = () => JSON.parse(localStorage.getItem('cart')!);
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  localStorage.clear();
  products = [book];
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('loja', () => {
  it('mostra os esgotados, mas não os deixa adicionar', async () => {
    products = [{ ...book, stock: 0 }];
    visit('/loja');
    fireEvent.click(await screen.findByRole('link', { name: /Livro.*Esgotado/ }));
    expect(await screen.findByText('Esgotado')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Adicionar ao carrinho' })).toBeNull();
  });

  it('adiciona até ao stock disponível e guarda no telemóvel', async () => {
    visit('/loja/3');
    await screen.findByRole('heading', { name: 'Livro' });
    click('Adicionar ao carrinho');
    click('Adicionar ao carrinho');
    expect(screen.getByText(/Não há mais em stock/)).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Adicionar ao carrinho' }).hasAttribute('disabled'),
    ).toBe(true);
    expect(screen.getByRole('link', { name: 'Carrinho (2)' })).toBeTruthy();
    expect(savedCart()).toEqual([{ id: 3, quantity: 2 }]);
  });
});

describe('carrinho', () => {
  it('usa o preço atual e soma o total', async () => {
    saveCart('[{"id":3,"quantity":1}]');
    visit('/carrinho');
    await screen.findByRole('link', { name: 'Livro' });
    click('Mais um Livro');
    expect(screen.getAllByText(/25,00\s€/)).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Finalizar encomenda' })).toBeTruthy();
    click('Remover Livro');
    expect(screen.getByText('O carrinho está vazio.')).toBeTruthy();
    expect(savedCart()).toEqual([]);
  });

  it('não deixa finalizar com mais do que o stock nem com produtos retirados', async () => {
    saveCart('[{"id":3,"quantity":5},{"id":9,"quantity":1}]');
    visit('/carrinho');
    expect(await screen.findByText(/Só há 2 em stock/)).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Finalizar encomenda' })).toBeNull();
    click('Ficar com 2');
    click('Remover produto indisponível');
    expect(await screen.findByRole('link', { name: 'Finalizar encomenda' })).toBeTruthy();
  });

  it.each(['não é json', '{"id":3}', '[null,{"id":3,"quantity":-1},{"id":"x","quantity":1}]'])(
    'ignora um carrinho guardado inválido: %s',
    (text) => {
      saveCart(text);
      visit('/carrinho');
      expect(screen.getByText('O carrinho está vazio.')).toBeTruthy();
    },
  );

  it('acompanha as alterações feitas noutro separador', () => {
    visit('/carrinho');
    saveCart('[{"id":3,"quantity":4}]');
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: 'cart' })));
    expect(screen.getByRole('link', { name: 'Carrinho (4)' })).toBeTruthy();
  });
});

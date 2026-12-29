import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AuthContext, type Auth } from '../src/contexts/AuthContext';
import ProductsPage from '../src/pages/backoffice/ProductsPage';

const product = {
  id: 3,
  name: 'Caderno',
  description: 'Capa dura.',
  category: 'STATIONERY',
  price: 9.9,
  stock: 0,
  status: 'DRAFT',
  image: null,
};
const fetchMock = vi.fn<(url: string, options?: RequestInit) => Promise<Response>>(async (url) => {
  const page = { items: [product], total: 1, page: 1, pageSize: 10 };
  return new Response(JSON.stringify(url.startsWith('/api/products?') ? page : { product }));
});
const sent = (method: string) => {
  const [url, options] = fetchMock.mock.calls.find(([, init]) => init?.method === method)!;
  return { url, body: JSON.parse(options!.body as string) };
};
const fill = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

beforeEach(async () => {
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
  render(
    <AuthContext value={{ user: { id: 1, name: 'Ana', role: 'MANAGER' } } as Auth}>
      <ProductsPage />
    </AuthContext>,
  );
  await screen.findByText('Caderno');
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('mostra o preço em euros e o que está esgotado', () => {
  expect(screen.getByText(/9,90\s€/)).toBeTruthy();
  expect(screen.getByText('Esgotado')).toBeTruthy();
});

it('depois de criar, abre o produto para juntar a imagem', async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Novo produto' }));
  expect(screen.queryByText('Imagem do produto')).toBeNull();
  fill('Nome', 'Caderno');
  fill('Descrição', 'Capa dura.');
  fill('Preço (€)', '9.90');
  fill('Stock', '5');
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
  expect(await screen.findByText('Imagem do produto')).toBeTruthy();
  expect(sent('POST').body).toMatchObject({ category: 'BOOKS', price: 9.9, stock: 5 });
});

it('ao editar envia também o stock que estava a ver', async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Editar Caderno' }));
  await screen.findByText('Imagem do produto');
  fill('Stock', '12');
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
  expect(await screen.findByText('Produto guardado')).toBeTruthy();
  expect(sent('PUT')).toMatchObject({
    url: '/api/products/3',
    body: { stock: 12, previousStock: 0, category: 'STATIONERY' },
  });
});

import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import DashboardPage from '../src/pages/backoffice/DashboardPage';

const stats = {
  totals: { visits: 12, pointViews: 40, answers: 7, completions: 3, orders: 2, sales: 39.8 },
  satisfaction: { count: 5, overall: 4.4, clarity: 4 },
  visits: [
    { start: '2027-01-04', count: 9 },
    { start: '2027-01-05', count: 3 },
  ],
};
let body: object;
const fetchMock = vi.fn<(url: string) => Promise<Response>>(
  async () => new Response(JSON.stringify(body)),
);
const lastQuery = () =>
  Object.fromEntries(new URL(fetchMock.mock.lastCall![0], 'http://localhost').searchParams);
const days = ({ from, to }: Record<string, string>) =>
  Math.round((Date.parse(to!) - Date.parse(from!)) / 86_400_000) + 1;

beforeEach(async () => {
  body = stats;
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('mostra os totais e o gráfico, com os mesmos valores em tabela', async () => {
  const { container } = render(<DashboardPage />);
  expect(await screen.findByText('4,4 de 5')).toBeTruthy();
  expect(screen.getByText(/39,80\s€ em vendas/)).toBeTruthy();
  const bars = [...container.querySelectorAll('[data-bar]')].map((b) => b.getAttribute('data-bar'));
  expect(bars).toEqual(['9', '3']);
  const row = within(screen.getByRole('table')).getByText('4 de janeiro de 2027').closest('tr')!;
  expect(within(row).getByText('9')).toBeTruthy();
});

it('começa nos últimos 30 dias e muda o período e o agrupamento', async () => {
  render(<DashboardPage />);
  await screen.findByText('4,4 de 5');
  expect(days(lastQuery())).toBe(30);
  expect(lastQuery().group).toBe('day');

  fireEvent.click(screen.getByRole('button', { name: '7 dias' }));
  fireEvent.change(screen.getByLabelText('Gráfico'), { target: { value: 'week' } });
  await waitFor(() => expect(lastQuery().group).toBe('week'));
  expect(days(lastQuery())).toBe(7);

  fireEvent.change(screen.getByLabelText('De'), { target: { value: '2027-01-01' } });
  await waitFor(() => expect(lastQuery().from).toBe('2027-01-01'));
});

it('sem avaliações não inventa uma média', async () => {
  body = { ...stats, satisfaction: { count: 0, overall: null, clarity: null } };
  render(<DashboardPage />);
  expect(await screen.findByText('Sem avaliações')).toBeTruthy();
  expect(screen.getByText('—')).toBeTruthy();
});

it('mudar o agrupamento larga a barra que estava escolhida', async () => {
  const { container } = render(<DashboardPage />);
  await screen.findByText('4,4 de 5');
  fireEvent.pointerEnter(container.querySelector('[data-bar="9"]')!);
  expect(screen.queryByText(/Passe por uma barra/)).toBeNull();
  fireEvent.change(screen.getByLabelText('Gráfico'), { target: { value: 'week' } });
  expect(await screen.findByText(/Passe por uma barra/)).toBeTruthy();
  expect(container.querySelector('.opacity-50')).toBeNull();
});

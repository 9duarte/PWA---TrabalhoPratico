import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import SurveysPage from '../src/pages/backoffice/SurveysPage';
import SurveyPage from '../src/pages/guide/SurveyPage';

const survey = {
  id: 1,
  overall: 5,
  clarity: 3,
  comment: 'Gostei',
  createdAt: '2027-01-05T15:30:00.000Z',
};
let saved: object | null;
const fetchMock = vi.fn(async (url: string, options?: RequestInit): Promise<Response> => {
  if (options?.method === 'POST') saved = survey;
  const page = { items: [survey], total: 1, page: 1, pageSize: 10 };
  return new Response(JSON.stringify(url.startsWith('/api/surveys') ? page : { survey: saved }));
});

beforeEach(() => {
  saved = null;
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('o visitante avalia e deixa de ver o formulário', async () => {
  render(<SurveyPage />);
  fireEvent.click((await screen.findAllByRole('radio', { name: '5 - Muito bom' }))[0]!);
  fireEvent.click(screen.getAllByRole('radio', { name: '3 - Razoável' })[1]!);
  fireEvent.change(screen.getByLabelText(/Comentário/), { target: { value: 'Gostei' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Enviar avaliação' }).closest('form')!);

  expect(await screen.findByText(/Obrigado/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Enviar avaliação' })).toBeNull();
  const [, options] = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')!;
  expect(JSON.parse(options!.body as string)).toEqual({
    overall: 5,
    clarity: 3,
    comment: 'Gostei',
  });
});

it('a gestão vê as avaliações e filtra por nota e data', async () => {
  render(<SurveysPage />);
  expect(await screen.findByText('Gostei')).toBeTruthy();
  expect(screen.getByRole('img', { name: '3 de 5' })).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Nota geral'), { target: { value: '4' } });
  fireEvent.change(screen.getByLabelText('De'), { target: { value: '2027-01-01' } });
  await waitFor(() => {
    const url = fetchMock.mock.lastCall![0];
    expect(url).toContain('overall=4');
    expect(url).toContain('from=2027-01-01');
    expect(url).toContain('sort=createdAt&order=desc');
  });
});

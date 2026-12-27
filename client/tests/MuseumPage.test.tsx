import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MuseumPage from '../src/pages/backoffice/MuseumPage';

const museum = {
  name: 'Museu Exemplo',
  description: 'História da cidade.',
  email: 'geral@museu.pt',
  phone: '255 000 000',
  openingHours: '10h às 18h',
  image: { id: 5, name: 'foto.png', credit: 'Ana, CC BY' },
};

const fetchMock = vi.fn();
const respond = (value: object | null) =>
  fetchMock.mockImplementation(async () => new Response(JSON.stringify({ museum: value })));
const sent = () => fetchMock.mock.calls.filter(([, options]) => options.method === 'PUT');

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('configuração do museu', () => {
  it('mostra os dados e a imagem, e guarda as alterações', async () => {
    respond(museum);
    render(<MuseumPage />);
    const name = await screen.findByLabelText<HTMLInputElement>('Nome');
    expect(name.value).toBe('Museu Exemplo');
    expect(screen.getByRole('img').getAttribute('src')).toBe('/api/files/5');

    fireEvent.change(name, { target: { value: 'Museu Novo' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText('Dados guardados')).toBeTruthy();
    expect(JSON.parse(sent()[0]![1].body)).toMatchObject({ name: 'Museu Novo' });
  });

  it('sem museu, só pede a imagem depois dos dados', async () => {
    respond(null);
    render(<MuseumPage />);
    expect(await screen.findByLabelText('Nome')).toBeTruthy();
    expect(screen.queryByText('Imagem de apresentação')).toBeNull();
  });

  it('não envia uma imagem com mais de 4 MB', async () => {
    respond(museum);
    render(<MuseumPage />);
    const input = await screen.findByLabelText(/Nova imagem/);
    const big = new File([new Uint8Array(4 * 1024 * 1024 + 1)], 'grande.png');
    fireEvent.change(input, { target: { files: [big] } });
    fireEvent.submit(input.closest('form')!);
    await waitFor(() =>
      expect(screen.getByRole('alert').textContent).toBe('A imagem não pode ter mais de 4 MB'),
    );
    expect(sent()).toHaveLength(0);
  });
});

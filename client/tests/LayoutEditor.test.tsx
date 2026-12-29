import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GuidePoint } from '../src/api/guide';
import { LayoutEditor } from '../src/components/LayoutEditor';

const point: GuidePoint & { status: string } = {
  id: 7,
  code: 'ABC234',
  title: 'A Ronda',
  description: 'Um quadro.',
  category: 'PAINTING',
  status: 'PUBLISHED',
  layout: 'HERO',
  // Como nos pontos criados antes: com "image" e sem "challenges"
  sections: ['image', 'description', 'gallery', 'video', 'documents'].map((key) => ({
    key,
    visible: true,
  })),
  room: { id: 1, name: 'Sala Azul' },
  image: null,
  attachments: [{ id: 6, kind: 'PDF', name: 'folheto.pdf', credit: null }],
  videos: [],
  challenges: [],
};
const fetchMock = vi.fn();
const onSaved = vi.fn();

beforeEach(() => {
  onSaved.mockReset();
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => new Response('{}'));
  vi.stubGlobal('fetch', fetchMock);
  render(
    <MemoryRouter>
      <LayoutEditor point={point} onSaved={onSaved} onClose={() => {}} />
    </MemoryRouter>,
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('editor do modelo', () => {
  it('guarda o modelo, a ordem e as secções ocultas', async () => {
    fireEvent.click(screen.getByLabelText('Imagem e texto lado a lado'));
    fireEvent.click(screen.getByLabelText('Galeria'));
    fireEvent.click(screen.getByRole('button', { name: 'Subir Galeria' }));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalled());

    const [url, options] = fetchMock.mock.lastCall!;
    expect(url).toBe('/api/points/7/layout');
    expect(JSON.parse(options.body)).toEqual({
      layout: 'SIDE_BY_SIDE',
      sections: [
        { key: 'gallery', visible: false },
        { key: 'description', visible: true },
        { key: 'video', visible: true },
        { key: 'documents', visible: true },
        { key: 'challenges', visible: true },
      ],
    });
  });

  it('a pré-visualização muda antes de guardar', () => {
    const preview = within(screen.getByRole('region', { name: 'Pré-visualização' }));
    expect(preview.getByText('folheto.pdf')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Documentos'));
    expect(preview.queryByText('folheto.pdf')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('não deixa ocultar a descrição nem os desafios', () => {
    const disabled = (name: string) => screen.getByLabelText<HTMLInputElement>(name).disabled;
    expect(disabled('Descrição')).toBe(true);
    expect(disabled('Desafios')).toBe(true);
    expect(disabled('Vídeos')).toBe(false);
  });
});

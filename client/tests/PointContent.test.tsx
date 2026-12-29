import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import type { GuidePoint } from '../src/api/guide';
import { PointContent } from '../src/components/PointContent';

const point: GuidePoint = {
  id: 1,
  code: 'ABC234',
  title: 'A Ronda',
  description: 'Um quadro.',
  category: 'PAINTING',
  layout: 'HERO',
  sections: ['documents', 'description', 'challenges'].map((key) => ({ key, visible: true })),
  room: { id: 1, name: 'Sala Azul' },
  image: { id: 5, name: 'ronda.jpg', credit: 'Rijksmuseum, domínio público' },
  attachments: [{ id: 6, kind: 'PDF', name: 'folheto.pdf', credit: null }],
  videos: [],
  challenges: [{ id: 3, title: 'Quem pintou?' }],
};

const show = (changes: Partial<GuidePoint> = {}) =>
  render(
    <MemoryRouter>
      <PointContent point={{ ...point, ...changes }} />
    </MemoryRouter>,
  );

/** Verdadeiro se o primeiro aparecer antes do segundo na página. */
const isBefore = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

afterEach(cleanup);

describe('modelos de apresentação', () => {
  it('em destaque, a imagem vem primeiro e as secções pela ordem escolhida', () => {
    show();
    const image = screen.getByRole('img');
    const documents = screen.getByRole('heading', { name: 'Documentos' });
    const description = screen.getByText('Um quadro.');
    expect(isBefore(image, documents)).toBe(true);
    expect(isBefore(documents, description)).toBe(true);
  });

  it('lado a lado, a imagem acompanha a descrição', () => {
    show({ layout: 'SIDE_BY_SIDE' });
    const image = screen.getByRole('img');
    expect(isBefore(screen.getByRole('heading', { name: 'Documentos' }), image)).toBe(true);
    expect(image.closest('.grid')!.contains(screen.getByText('Um quadro.'))).toBe(true);
  });

  it.each(['HERO', 'SIDE_BY_SIDE'] as const)(
    '%s mostra a fonte e aceita não ter imagem',
    (layout) => {
      show({ layout });
      expect(screen.getByText('Rijksmuseum, domínio público')).toBeTruthy();
      cleanup();
      show({ layout, image: null });
      expect(screen.queryByRole('img')).toBeNull();
      expect(screen.getByRole('heading', { name: 'A Ronda' })).toBeTruthy();
      expect(screen.getByText('Um quadro.')).toBeTruthy();
    },
  );

  it('não mostra uma secção oculta nem uma vazia', () => {
    show({
      sections: [
        { key: 'documents', visible: false },
        { key: 'video', visible: true },
      ],
    });
    expect(screen.queryByRole('heading', { name: 'Documentos' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Vídeos' })).toBeNull();
  });
});

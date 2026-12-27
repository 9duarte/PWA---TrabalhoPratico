import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Trail, TrailPoint } from '../src/api/trails';
import { TrailForm } from '../src/components/TrailForm';

const point = (id: number, title: string, status = 'PUBLISHED') =>
  ({ id, title, code: 'X', status, room: { name: 'Azul', status: 'PUBLISHED' } }) as TrailPoint;

const [vase, painting, statue] = [
  point(1, 'Vaso'),
  point(2, 'Quadro'),
  point(3, 'Estátua', 'DRAFT'),
] as const;
const trail: Trail = {
  id: 9,
  name: 'Destaques',
  description: 'A não perder.',
  durationMinutes: 45,
  status: 'DRAFT',
  points: [vase, painting],
};
const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (url: string) =>
    url.endsWith('/points')
      ? new Response(JSON.stringify({ points: [statue, painting, vase] }))
      : new Response(JSON.stringify({ warnings: ['aviso'] })),
  );
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const sequence = () => screen.getAllByRole('listitem').map((item) => item.firstChild!.textContent);

describe('formulário do percurso', () => {
  it('ordena, junta e retira pontos, e guarda pela ordem escolhida', async () => {
    const onSaved = vi.fn();
    render(<TrailForm trail={trail} onSaved={onSaved} onClose={() => {}} />);
    expect(sequence()).toEqual(['1. Vaso', '2. Quadro']);

    // Só se oferecem os pontos que ainda não estão no percurso
    await screen.findByRole('option', { name: 'Estátua (Azul)' });
    expect(screen.getAllByRole('option')).toHaveLength(2);
    fireEvent.change(screen.getByLabelText('Ponto a juntar'), { target: { value: '3' } });
    press('Juntar');
    press('Subir Quadro');
    expect(sequence()).toEqual([
      '1. Quadro',
      '2. Vaso',
      '3. Estátua (não visível para os visitantes)',
    ]);
    press('Descer Quadro');
    press('Subir Estátua');
    press('Retirar Vaso');

    press('Guardar');
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(['aviso']));
    const [url, options] = fetchMock.mock.lastCall!;
    expect(url).toBe('/api/trails/9');
    expect(options.method).toBe('PUT');
    expect(JSON.parse(options.body)).toMatchObject({ name: 'Destaques', pointIds: [3, 2] });
  });

  it('o primeiro não sobe e o último não desce', () => {
    render(<TrailForm trail={trail} onSaved={() => {}} onClose={() => {}} />);
    const disabled = (name: string) =>
      screen.getByRole<HTMLButtonElement>('button', { name }).disabled;
    expect(disabled('Subir Vaso')).toBe(true);
    expect(disabled('Descer Vaso')).toBe(false);
    expect(disabled('Descer Quadro')).toBe(true);
  });
});

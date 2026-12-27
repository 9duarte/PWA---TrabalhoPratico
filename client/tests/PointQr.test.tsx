import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Point } from '../src/api/points';
import { PointQr } from '../src/components/PointQr';

afterEach(cleanup);

const point = { code: 'ABC234', title: 'A Ronda', status: 'PUBLISHED' } as Point;

describe('QR do ponto', () => {
  it('aponta para o endereço com o código fixo, não para o título', () => {
    render(<PointQr point={point} onClose={() => {}} />);
    const image = screen.getByRole('img', { name: 'QR Code de A Ronda' });
    const data = new URL(image.getAttribute('src')!).searchParams.get('data');
    expect(data).toBe(`${window.location.origin}/p/ABC234`);
  });
});

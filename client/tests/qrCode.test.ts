import { describe, expect, it } from 'vitest';
import { readPointCode } from '../src/api/qrCode';

describe('código lido', () => {
  it.each([
    ['https://museu.pt/p/ABC234', 'ABC234'],
    [' abc234 ', 'ABC234'],
  ])('aceita %s', (text, code) => {
    expect(readPointCode(text)).toBe(code);
  });

  it.each(['https://outro.site/pagina', 'WIFI:S:rede;;', ''])('recusa %s', (text) => {
    expect(readPointCode(text)).toBeNull();
  });
});

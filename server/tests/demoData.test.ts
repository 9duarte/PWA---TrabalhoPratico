import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as demo from '../scripts/demo-data.js';

const codes = demo.points.map((point) => point.code);

describe('dados de demonstração', () => {
  it('têm tudo o que o plano pede', () => {
    expect(demo.rooms).toHaveLength(3);
    expect(demo.points).toHaveLength(6);
    expect(demo.trails).toHaveLength(2);
    expect(demo.challenges).toHaveLength(4);
    expect(demo.products).toHaveLength(4);
  });

  it('todas as imagens existem e indicam a fonte', () => {
    for (const { image } of [demo.museum, ...demo.points, ...demo.products]) {
      const path = join(import.meta.dirname, '../scripts/demo-images', image.file);
      expect(existsSync(path), image.file).toBe(true);
      expect(image.credit).toBeTruthy();
      expect(image.credit.length).toBeLessThanOrEqual(190);
    }
  });

  it('as ligações entre conteúdos estão certas', () => {
    const rooms = demo.rooms.map((room) => room.name);
    expect(demo.points.every((point) => rooms.includes(point.room))).toBe(true);
    expect(new Set(codes).size).toBe(codes.length);
    // Sem os caracteres que se confundem, como nos códigos gerados
    expect(codes.every((code) => /^[A-HJKMNP-Z2-9]{6}$/.test(code))).toBe(true);
    expect(demo.challenges.every((challenge) => codes.includes(challenge.point))).toBe(true);
    expect(demo.trails.flatMap((t) => t.points).every((code) => codes.includes(code))).toBe(true);
  });
});

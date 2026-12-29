/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { api } from '../src/api/http';

const read = (path: string) => readFileSync(join(import.meta.dirname, '../public', path));

/** Corre o sw.js com um "self" e uma cache de imitação e devolve o que ele registou. */
function loadWorker(fetchMock: () => Promise<unknown>) {
  const listeners: Record<string, (event: object) => void> = {};
  const self = {
    addEventListener: (name: string, run: (event: object) => void) => (listeners[name] = run),
  };
  const caches = { match: async (file: unknown) => `guardado: ${String(file)}` };
  new Function('self', 'caches', 'fetch', read('sw.js').toString())(self, caches, fetchMock);
  return (request: { mode: string; url: string }) => {
    let response: Promise<unknown> | undefined;
    listeners.fetch!({ request, respondWith: (r: Promise<unknown>) => (response = r) });
    return response;
  };
}

describe('PWA', () => {
  it('os ícones do manifest existem e têm o tamanho indicado', () => {
    const { icons } = JSON.parse(read('manifest.webmanifest').toString());
    expect(icons).toHaveLength(3);
    for (const { src, sizes } of icons) {
      const png = read(src);
      // Num PNG, a largura e a altura estão nos bytes 16 a 23
      expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(sizes);
    }
  });

  it('uma página usa a rede e, sem ela, mostra a página offline', async () => {
    const page = { mode: 'navigate', url: 'https://museu.pt/loja' };
    expect(await loadWorker(async () => 'da rede')(page)).toBe('da rede');
    const offline = loadWorker(() => Promise.reject(new Error('sem rede')));
    expect(await offline(page)).toBe('guardado: /offline.html');
  });

  it('nunca responde pela API', () => {
    const respond = loadWorker(async () => 'da rede');
    expect(respond({ mode: 'cors', url: 'https://museu.pt/api/guide/products' })).toBeUndefined();
  });

  it('sem rede, o erro da API é claro', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('Failed to fetch')));
    await expect(api('/museum')).rejects.toThrow('Sem ligação');
    vi.unstubAllGlobals();
  });
});

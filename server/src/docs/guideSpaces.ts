import { errorResponse, jsonExample, pathId, queryParam } from './helpers.js';

const room = { id: 2, name: 'Sala da Pintura', description: 'Pintura do século XIX.' };
const trail = {
  id: 1,
  name: 'Destaques do museu',
  description: 'As peças a não perder.',
  durationMinutes: 45,
};
const point = {
  id: 7,
  code: 'ABC234',
  title: 'A Ronda',
  category: 'PAINTING',
  imageId: 5,
  room: { name: 'Sala da Pintura' },
};
const product = {
  id: 1,
  name: 'Caderno do museu',
  description: 'Caderno de capa dura, com 120 páginas.',
  category: 'STATIONERY',
  price: 9.9,
  stock: 25,
  image: { id: 12, credit: 'Foto: Ana Silva, CC BY 4.0' },
};
const tags = ['Guia'];
const ok = (example: object) => ({ description: 'Sucesso', ...jsonExample(example) });
const search = queryParam('search', 'Texto no nome ou na descrição');

export const guideSpacePaths = {
  '/guide/rooms': {
    get: {
      summary: 'Salas publicadas (público)',
      tags,
      parameters: [search],
      responses: { '200': ok({ rooms: [{ ...room, pointCount: 3 }] }) },
    },
  },
  '/guide/rooms/{id}': {
    get: {
      summary: 'Sala publicada, com os pontos visíveis (público)',
      tags,
      parameters: [pathId],
      responses: {
        '200': ok({ room: { ...room, points: [point] } }),
        '404': errorResponse('Não existe ou não está publicada', 'Sala não encontrada'),
      },
    },
  },
  '/guide/trails': {
    get: {
      summary: 'Percursos publicados (público)',
      tags,
      parameters: [search],
      responses: { '200': ok({ trails: [{ ...trail, pointCount: 6 }] }) },
    },
  },
  '/guide/trails/{id}': {
    get: {
      summary: 'Percurso publicado, com os pontos por ordem (público)',
      description: 'active e progress referem-se à visita em curso; progress é null sem visita.',
      tags,
      parameters: [pathId],
      responses: {
        '200': ok({
          trail: { ...trail, points: [{ ...point, visited: true }] },
          active: true,
          progress: { done: 1, total: 2 },
        }),
        '404': errorResponse('Não existe ou não está publicado', 'Percurso não encontrado'),
      },
    },
  },
  '/guide/products': {
    get: {
      summary: 'Produtos publicados da loja (público)',
      description: 'Com stock 0, o produto aparece como esgotado.',
      tags,
      parameters: [
        search,
        queryParam('category', 'Categoria', ['BOOKS', 'STATIONERY', 'DECORATION', 'OTHER']),
        queryParam('ids', 'Só estes produtos, separados por vírgulas (usado pelo carrinho)'),
      ],
      responses: {
        '200': ok({ products: [product] }),
        '400': errorResponse('Parâmetros inválidos', 'Dados inválidos'),
      },
    },
  },
  '/guide/products/{id}': {
    get: {
      summary: 'Produto publicado (público)',
      tags,
      parameters: [pathId],
      responses: {
        '200': ok({ product }),
        '404': errorResponse('Não existe ou não está publicado', 'Produto não encontrado'),
      },
    },
  },
};

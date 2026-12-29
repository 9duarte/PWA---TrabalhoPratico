import { errorResponse, jsonExample, pathId, staffErrors } from './helpers.js';

const layout = {
  layout: 'SIDE_BY_SIDE',
  sections: [
    { key: 'description', visible: true },
    { key: 'video', visible: true },
    { key: 'gallery', visible: false },
    { key: 'documents', visible: true },
    { key: 'challenges', visible: true },
  ],
};
const point = {
  id: 7,
  code: 'ABC234',
  title: 'A Ronda',
  description: 'Quadro de 1642.',
  category: 'PAINTING',
  status: 'DRAFT',
  ...layout,
  room: { id: 2, name: 'Sala da Pintura', status: 'PUBLISHED' },
  image: null,
  attachments: [],
  videos: [],
  challenges: [],
};
const success = { description: 'O ponto como o visitante o vê', ...jsonExample({ point }) };
const notFound = errorResponse('Não existe', 'Ponto não encontrado');

export const layoutPaths = {
  '/points/{id}/layout': {
    get: {
      summary: 'Modelo e conteúdo de um ponto, para a pré-visualização',
      security: [{ session: [] }],
      parameters: [pathId],
      responses: { '200': success, '404': notFound, ...staffErrors },
    },
    put: {
      summary: 'Guardar o modelo e as secções (o Utilizador só em rascunhos)',
      description:
        'sections leva todas as secções, pela ordem em que aparecem. Só gallery, video e documents se podem ocultar. Num ponto publicado, a alteração é imediata.',
      security: [{ session: [] }],
      parameters: [pathId],
      requestBody: { required: true, ...jsonExample(layout) },
      responses: {
        '200': success,
        '400': errorResponse('Secção em falta, repetida ou obrigatória oculta', 'Dados inválidos'),
        '404': notFound,
        '409': errorResponse('Está arquivado', 'Recupere o ponto antes de o editar'),
        ...staffErrors,
      },
    },
  },
};

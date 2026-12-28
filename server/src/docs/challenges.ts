import { jsonExample, pathId, staffErrors } from './helpers.js';

const example = {
  title: 'O pintor',
  question: 'Quem pintou o quadro?',
  explanation: 'Está assinado no canto.',
  score: 10,
  pointId: 1,
  options: ['Rembrandt', 'Vermeer'],
  correctIndex: 0,
};

const operation = (summary: string, extra: object = {}, success = '200') => ({
  summary,
  tags: ['Desafios'],
  security: [{ session: [] }],
  responses: { [success]: { description: 'Sucesso' }, ...staffErrors },
  ...extra,
});
const body = { requestBody: jsonExample(example) };

export const challengePaths = {
  '/challenges': {
    get: operation('Listar desafios'),
    post: operation('Criar um desafio (2 a 4 opções, uma certa)', body, '201'),
  },
  '/challenges/points': { get: operation('Pontos onde colocar desafios') },
  '/challenges/{id}': {
    put: operation('Editar (respondido: só título e explicação)', {
      parameters: [pathId],
      ...body,
    }),
    delete: operation('Apagar, ou arquivar se tiver respostas', { parameters: [pathId] }),
  },
  '/challenges/{id}/status': {
    patch: operation('Publicar, despublicar ou recuperar', {
      parameters: [pathId],
      requestBody: jsonExample({ status: 'PUBLISHED' }),
    }),
  },
};

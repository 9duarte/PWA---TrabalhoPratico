import { errorResponse, jsonExample, queryParam, staffErrors } from './helpers.js';

const answers = { overall: 5, clarity: 4, comment: 'Gostei muito da Sala da Pintura.' };
const survey = { id: 1, ...answers, createdAt: '2027-01-05T15:30:00.000Z' };
const ok = (example: object) => ({ description: 'Sucesso', ...jsonExample(example) });
const tags = ['Satisfação'];

export const surveyPaths = {
  '/visit/survey': {
    get: {
      summary: 'Avaliação da visita em curso (público)',
      description: 'survey é null se ainda não foi feita ou se não há visita.',
      tags,
      responses: { '200': ok({ survey }) },
    },
    post: {
      summary: 'Avaliar a visita, uma vez por sessão (público)',
      description: 'Notas de 1 a 5; comentário opcional. Se não houver visita, começa uma.',
      tags,
      requestBody: { required: true, ...jsonExample(answers) },
      responses: {
        '201': ok({ survey }),
        '400': errorResponse('Notas fora de 1 a 5 ou comentário longo', 'Dados inválidos'),
        '409': errorResponse('Já respondeu', 'Já avaliou esta visita'),
      },
    },
  },
  '/surveys': {
    get: {
      summary: 'Consultar avaliações, com pesquisa e filtros (Admin e Gestor)',
      tags,
      security: [{ session: [] }],
      parameters: [
        queryParam('search', 'Texto no comentário'),
        queryParam('overall', 'Nota geral', ['1', '2', '3', '4', '5']),
        queryParam('from', 'Desde este dia (AAAA-MM-DD)'),
        queryParam('to', 'Até este dia, inclusive (AAAA-MM-DD)'),
        queryParam('sort', 'Campo de ordenação', ['createdAt', 'overall', 'clarity']),
        queryParam('order', 'Sentido', ['asc', 'desc']),
        queryParam('page', 'Página, a começar em 1'),
        queryParam('pageSize', 'Avaliações por página (máx. 100)'),
      ],
      responses: {
        '200': ok({ items: [survey], total: 1, page: 1, pageSize: 10 }),
        '400': errorResponse('Parâmetros inválidos', 'Dados inválidos'),
        ...staffErrors,
      },
    },
  },
};

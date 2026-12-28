import { errorResponse, jsonExample, pathId, queryParam, staffErrors } from './helpers.js';

const fields = { name: 'Sala da Pintura', description: 'Pintura portuguesa do século XIX.' };
const room = { id: 2, ...fields, status: 'DRAFT', imageId: null, _count: { points: 3 } };

const ok = (example: object) => ({ description: 'Sucesso', ...jsonExample(example) });
const notFound = errorResponse('Não existe', 'Sala não encontrada');
const invalid = errorResponse('Dados inválidos', 'Dados inválidos');
const security = [{ session: [] }];

export const roomPaths = {
  '/rooms': {
    get: {
      summary: 'Listar salas, com pesquisa, filtro, ordenação e paginação',
      security,
      parameters: [
        queryParam('search', 'Texto no nome ou na descrição'),
        queryParam('status', 'Estado', ['DRAFT', 'PUBLISHED']),
        queryParam('sort', 'Campo de ordenação', ['name', 'status', 'id']),
        queryParam('order', 'Sentido', ['asc', 'desc']),
        queryParam('page', 'Página, a começar em 1'),
        queryParam('pageSize', 'Salas por página (máx. 100)'),
      ],
      responses: {
        '200': ok({ items: [room], total: 1, page: 1, pageSize: 10 }),
        '400': invalid,
        ...staffErrors,
      },
    },
    post: {
      summary: 'Criar uma sala (nasce em rascunho)',
      security,
      requestBody: { required: true, ...jsonExample(fields) },
      responses: { '201': ok({ room }), '400': invalid, ...staffErrors },
    },
  },
  '/rooms/{id}': {
    get: {
      summary: 'Obter uma sala',
      security,
      parameters: [pathId],
      responses: { '200': ok({ room }), '404': notFound, ...staffErrors },
    },
    put: {
      summary: 'Editar uma sala (o Utilizador só rascunhos)',
      security,
      parameters: [pathId],
      requestBody: { required: true, ...jsonExample(fields) },
      responses: { '200': ok({ room }), '400': invalid, '404': notFound, ...staffErrors },
    },
    delete: {
      summary: 'Apagar uma sala sem pontos (Admin e Gestor)',
      security,
      parameters: [pathId],
      responses: {
        '200': ok({ result: 'deleted' }),
        '404': notFound,
        '409': errorResponse(
          'A sala tem pontos',
          'Mova primeiro os pontos desta sala para outra (3 no total)',
        ),
        ...staffErrors,
      },
    },
  },
  '/rooms/{id}/status': {
    patch: {
      summary: 'Publicar ou despublicar (Admin e Gestor)',
      description:
        'Ao despublicar, os pontos da sala deixam de ser visíveis e os percursos que fiquem sem pontos visíveis passam a rascunho (indicados em warnings).',
      security,
      parameters: [pathId],
      requestBody: { required: true, ...jsonExample({ status: 'PUBLISHED' }) },
      responses: {
        '200': ok({ room: { ...room, status: 'PUBLISHED' }, warnings: [] }),
        '400': invalid,
        '404': notFound,
        ...staffErrors,
      },
    },
  },
};

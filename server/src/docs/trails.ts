import { errorResponse, jsonExample, pathId, queryParam, staffErrors } from './helpers.js';

const fields = {
  name: 'Destaques do museu',
  description: 'As peças a não perder.',
  durationMinutes: 45,
};
const body = { required: true, ...jsonExample({ ...fields, pointIds: [7, 3] }) };
const point = {
  id: 7,
  code: 'ABC234',
  title: 'A Ronda',
  status: 'PUBLISHED',
  room: { name: 'Sala da Pintura', status: 'PUBLISHED' },
};
const trail = { id: 1, ...fields, status: 'DRAFT', points: [point] };

const ok = (example: object) => ({ description: 'Sucesso', ...jsonExample(example) });
const notFound = errorResponse('Não existe', 'Percurso não encontrado');
const invalid = errorResponse(
  'Dados inválidos, ou ponto inexistente ou arquivado',
  'O percurso inclui um ponto que não existe ou está arquivado',
);
const security = [{ session: [] }];

export const trailPaths = {
  '/trails': {
    get: {
      summary: 'Listar percursos, com pesquisa, filtro, ordenação e paginação',
      security,
      parameters: [
        queryParam('search', 'Texto no nome ou na descrição'),
        queryParam('status', 'Estado (sem isto, todos menos os arquivados)', [
          'DRAFT',
          'PUBLISHED',
          'ARCHIVED',
        ]),
        queryParam('sort', 'Campo de ordenação', ['name', 'durationMinutes', 'status', 'id']),
        queryParam('order', 'Sentido', ['asc', 'desc']),
        queryParam('page', 'Página, a começar em 1'),
        queryParam('pageSize', 'Percursos por página (máx. 100)'),
      ],
      responses: {
        '200': ok({ items: [trail], total: 1, page: 1, pageSize: 10 }),
        '400': errorResponse('Parâmetros inválidos', 'Dados inválidos'),
        ...staffErrors,
      },
    },
    post: {
      summary: 'Criar um percurso (nasce em rascunho)',
      description: 'A ordem de pointIds é a ordem da visita.',
      security,
      requestBody: body,
      responses: { '201': ok({ trail, warnings: [] }), '400': invalid, ...staffErrors },
    },
  },
  '/trails/points': {
    get: {
      summary: 'Pontos que se podem juntar a um percurso',
      security,
      responses: { '200': ok({ points: [point] }), ...staffErrors },
    },
  },
  '/trails/{id}': {
    get: {
      summary: 'Obter um percurso, com os pontos por ordem',
      security,
      parameters: [pathId],
      responses: { '200': ok({ trail }), '404': notFound, ...staffErrors },
    },
    put: {
      summary: 'Editar um percurso e a sequência de pontos (o Utilizador só rascunhos)',
      security,
      parameters: [pathId],
      requestBody: body,
      responses: {
        '200': ok({ trail, warnings: [] }),
        '400': invalid,
        '404': notFound,
        '409': errorResponse('Está arquivado', 'Recupere o percurso antes de o editar'),
        ...staffErrors,
      },
    },
    delete: {
      summary: 'Apagar um percurso, ou arquivar se tiver histórico (Admin e Gestor)',
      description:
        'Fica arquivado (result: "archived") se já foi concluído ou se há visitantes a fazê-lo. Os pontos ficam sempre.',
      security,
      parameters: [pathId],
      responses: {
        '200': ok({ result: 'deleted' }),
        '404': notFound,
        ...staffErrors,
      },
    },
  },
  '/trails/{id}/status': {
    patch: {
      summary: 'Publicar, despublicar ou recuperar um arquivado (Admin e Gestor)',
      security,
      parameters: [pathId],
      requestBody: { required: true, ...jsonExample({ status: 'PUBLISHED' }) },
      responses: {
        '200': ok({ trail: { ...trail, status: 'PUBLISHED' }, warnings: [] }),
        '400': errorResponse('Estado inválido', 'Dados inválidos'),
        '404': notFound,
        '409': errorResponse(
          'Sem pontos visíveis',
          'Junte pelo menos um ponto publicado, numa sala publicada',
        ),
        ...staffErrors,
      },
    },
  },
};

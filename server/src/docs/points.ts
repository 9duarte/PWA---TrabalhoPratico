import { jsonBody } from './helpers.js';

const id = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };
const fields = ['title', 'description', 'category', 'roomId'];

const operation = (summary: string, extra: object = {}, success = '200') => ({
  summary,
  security: [{ session: [] }],
  responses: {
    [success]: { description: 'Sucesso' },
    '401': { description: 'Sem sessão' },
    '403': { description: 'Sem permissão' },
  },
  ...extra,
});

const filter = (name: string) => ({ name, in: 'query', schema: { type: 'string' } });

export const pointPaths = {
  '/points': {
    get: operation('Listar pontos, com pesquisa, filtros, ordenação e paginação', {
      parameters: ['search', 'roomId', 'category', 'status', 'sort', 'order', 'page'].map(filter),
    }),
    post: operation('Criar um ponto (rascunho)', { requestBody: jsonBody(fields) }, '201'),
  },
  '/points/rooms': { get: operation('Salas disponíveis para os pontos') },
  '/points/{id}/status': {
    patch: operation('Publicar, despublicar ou recuperar (Admin e Gestor)', {
      parameters: [id],
      requestBody: jsonBody(['status']),
    }),
  },
  '/points/{id}': {
    get: operation('Obter um ponto', { parameters: [id] }),
    put: operation('Editar um ponto (o Utilizador só rascunhos)', {
      parameters: [id],
      requestBody: jsonBody(fields),
    }),
    delete: operation('Apagar, ou arquivar se tiver histórico (Admin e Gestor)', {
      parameters: [id],
    }),
  },
};

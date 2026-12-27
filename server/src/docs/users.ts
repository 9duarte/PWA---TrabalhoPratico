import { jsonBody } from './helpers.js';

const id = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };
const query = (name: string, schema: object) => ({ name, in: 'query', schema });

/** Operação só para o Administrador. */
const adminOnly = (summary: string, extra: object = {}, success = '204') => ({
  summary,
  security: [{ session: [] }],
  responses: {
    [success]: { description: 'Sucesso' },
    '401': { description: 'Sem sessão' },
    '403': { description: 'Só o Administrador' },
  },
  ...extra,
});

export const userPaths = {
  '/users': {
    get: adminOnly(
      'Listar contas, com pesquisa, filtros, ordenação e paginação',
      {
        parameters: [
          query('search', { type: 'string' }),
          query('role', { type: 'string', enum: ['ADMIN', 'MANAGER', 'STAFF'] }),
          query('status', { type: 'string', enum: ['PENDING', 'ACTIVE', 'INACTIVE'] }),
          query('sort', { type: 'string', enum: ['name', 'username', 'createdAt'] }),
          query('order', { type: 'string', enum: ['asc', 'desc'] }),
          query('page', { type: 'integer' }),
          query('pageSize', { type: 'integer' }),
        ],
      },
      '200',
    ),
    post: adminOnly(
      'Criar um funcionário ativo',
      { requestBody: jsonBody(['name', 'username', 'email', 'password', 'role']) },
      '201',
    ),
  },
  '/users/{id}': {
    patch: adminOnly(
      'Editar um funcionário',
      { parameters: [id], requestBody: jsonBody(['name', 'email', 'role']) },
      '200',
    ),
    delete: adminOnly('Rejeitar um pedido de acesso', { parameters: [id] }),
  },
  '/users/{id}/status': {
    patch: adminOnly(
      'Desativar ou reativar uma conta',
      { parameters: [id], requestBody: jsonBody(['status']) },
      '200',
    ),
  },
  '/users/{id}/approve': {
    post: adminOnly('Aprovar um pedido de acesso', {
      parameters: [id],
      requestBody: jsonBody(['role']),
    }),
  },
};

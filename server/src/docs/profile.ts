import { jsonBody } from './helpers.js';

const operation = (summary: string, body: string[], success: string) => ({
  summary,
  security: [{ session: [] }],
  requestBody: jsonBody(body),
  responses: {
    [success]: { description: 'Sucesso' },
    '400': { description: 'Dados inválidos' },
    '401': { description: 'Sem sessão' },
  },
});

export const profilePaths = {
  '/profile': { patch: operation('Editar o meu nome e email', ['name', 'email'], '200') },
  '/profile/password': {
    put: operation('Mudar a password e terminar as outras sessões', ['current', 'password'], '204'),
  },
};

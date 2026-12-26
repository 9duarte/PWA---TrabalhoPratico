export const openapi = {
  openapi: '3.0.3',
  info: { title: 'API do Museu', version: '0.1.0' },
  servers: [{ url: '/api' }],
  paths: {
    '/health': {
      get: {
        summary: 'Verifica se a API está ativa',
        responses: { '200': { description: 'API ativa' } },
      },
    },
  },
};

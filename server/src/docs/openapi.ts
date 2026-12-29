import { jsonBody } from './helpers.js';
import { challengePaths } from './challenges.js';
import { chatPaths } from './chat.js';
import { guidePaths } from './guide.js';
import { pointPaths } from './points.js';
import { profilePaths } from './profile.js';
import { userPaths } from './users.js';
import { guideSpacePaths } from './guideSpaces.js';
import { layoutPaths } from './layouts.js';
import { museumPaths } from './museum.js';
import { roomPaths } from './rooms.js';
import { orderPaths } from './orders.js';
import { productPaths } from './products.js';
import { statsPaths } from './stats.js';
import { surveyPaths } from './surveys.js';
import { trailPaths } from './trails.js';

export const openapi = {
  openapi: '3.0.3',
  info: { title: 'API do Museu', version: '0.1.0' },
  servers: [{ url: '/api' }],
  components: {
    securitySchemes: { session: { type: 'apiKey', in: 'cookie', name: 'museu_session' } },
  },
  paths: {
    ...userPaths,
    ...pointPaths,
    ...guidePaths,
    ...chatPaths,
    ...challengePaths,
    ...profilePaths,
    ...museumPaths,
    ...layoutPaths,
    ...guideSpacePaths,
    ...roomPaths,
    ...trailPaths,
    ...surveyPaths,
    ...productPaths,
    ...orderPaths,
    ...statsPaths,
    '/auth/login': {
      post: {
        summary: 'Iniciar sessão com nome de utilizador ou email',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['identifier', 'password'],
                properties: {
                  identifier: { type: 'string' },
                  password: { type: 'string', format: 'password' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Sessão criada (cookie httpOnly, 8 horas)' },
          '400': { description: 'Dados inválidos' },
          '401': { description: 'Credenciais inválidas' },
          '403': { description: 'Conta pendente ou desativada' },
        },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Pedir acesso (fica pendente de aprovação)',
        requestBody: jsonBody(['name', 'username', 'email', 'password']),
        responses: {
          '201': { description: 'Pedido registado' },
          '400': { description: 'Dados inválidos' },
          '409': { description: 'Utilizador ou email já usados' },
        },
      },
    },
    '/auth/qr-code': {
      post: {
        summary: 'Gerar um código de login por QR (uso único, 60 s)',
        security: [{ session: [] }],
        responses: {
          '201': { description: 'Código criado' },
          '401': { description: 'Sem sessão' },
        },
      },
    },
    '/auth/qr': {
      post: {
        summary: 'Entrar com o código lido',
        requestBody: jsonBody(['code']),
        responses: {
          '200': { description: 'Sessão criada' },
          '401': { description: 'Código inválido, já usado ou expirado' },
        },
      },
    },
    '/auth/logout': {
      post: {
        summary: 'Terminar sessão',
        responses: { '204': { description: 'Sessão terminada' } },
      },
    },
    '/auth/me': {
      get: {
        summary: 'Utilizador autenticado',
        security: [{ session: [] }],
        responses: {
          '200': { description: 'Dados do utilizador' },
          '401': { description: 'Sessão inválida ou expirada' },
        },
      },
    },
    '/health': {
      get: {
        summary: 'Verifica se a API está ativa',
        responses: { '200': { description: 'API ativa' } },
      },
    },
  },
};

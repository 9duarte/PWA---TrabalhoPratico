import { jsonExample, pathId, staffErrors } from './helpers.js';

const message = { requestBody: jsonExample({ body: 'A que horas fecham?' }) };
const operation = (summary: string, extra: object = {}, success = '200', staff = false) => ({
  summary,
  tags: ['Chat'],
  ...(staff && { security: [{ session: [] }] }),
  responses: { [success]: { description: 'Sucesso' }, ...(staff && staffErrors) },
  ...extra,
});

export const chatPaths = {
  '/chat': { get: operation('A minha conversa (visitante)') },
  '/chat/messages': { post: operation('Enviar mensagem ao museu', message, '201') },
  '/conversations': { get: operation('Conversas com os visitantes', {}, '200', true) },
  '/conversations/{id}': {
    get: operation('Histórico de uma conversa', { parameters: [pathId] }, '200', true),
  },
  '/conversations/{id}/messages': {
    post: operation('Responder', { parameters: [pathId], ...message }, '201', true),
  },
};

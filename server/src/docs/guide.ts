export const visitorOperation = (summary: string, extra: object = {}, success = '200') => ({
  summary,
  tags: ['Guia'],
  responses: { [success]: { description: 'Sucesso' }, '401': { description: 'Sem visita' } },
  ...extra,
});

export const codeParam = { name: 'code', in: 'path', required: true, schema: { type: 'string' } };

export const guidePaths = {
  '/guide/points': { get: visitorOperation('Pontos publicados') },
  '/guide/points/{code}': {
    get: visitorOperation('Ponto pelo código do QR (410 se arquivado)', {
      parameters: [codeParam],
    }),
  },
  '/guide/challenges/{id}': {
    get: visitorOperation('Pergunta e opções (sem a resposta certa antes de responder)'),
  },
  '/visit/challenges/{id}': {
    post: visitorOperation('Responder (só a primeira resposta conta)', {}, '201'),
  },
  '/guide/trails': { get: visitorOperation('Percursos publicados') },
  '/visit/points/{code}': {
    post: visitorOperation('Marcar um ponto como visitado (sem repetir)', {
      parameters: [codeParam],
    }),
  },
  '/visit/trail': { put: visitorOperation('Escolher o percurso (trailId, ou null)') },
  '/visit': {
    get: visitorOperation('Estado da visita'),
    post: visitorOperation('Iniciar a visita (24 horas)', {}, '201'),
  },
};

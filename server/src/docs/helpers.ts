/** Corpo JSON de um pedido, com todos os campos de texto. */
export const jsonBody = (required: string[], optional: string[] = []) => ({
  required: true,
  content: {
    'application/json': {
      schema: {
        type: 'object',
        required,
        properties: Object.fromEntries(
          [...required, ...optional].map((name) => [name, { type: 'string' }]),
        ),
      },
    },
  },
});

export const jsonExample = (example: object) => ({ content: { 'application/json': { example } } });

export const errorResponse = (description: string, message: string) => ({
  description,
  ...jsonExample({ error: message }),
});

/** Erros comuns a todas as rotas do backoffice. */
export const staffErrors = {
  '401': errorResponse('Sem sessão', 'Sessão inválida ou expirada'),
  '403': errorResponse('Sem permissão', 'Sem permissão para esta operação'),
};

export const pathId = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };

export const queryParam = (name: string, description: string, values?: string[]) => ({
  name,
  in: 'query',
  description,
  schema: { type: 'string', enum: values },
});

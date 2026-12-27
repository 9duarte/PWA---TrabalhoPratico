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

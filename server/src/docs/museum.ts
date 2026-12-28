const museumFields = {
  name: 'Museu Exemplo',
  description: 'Museu dedicado à história da cidade.',
  email: 'geral@museu.pt',
  phone: '255 000 000',
  openingHours: 'Terça a domingo, das 10h às 18h',
};

const museumResponse = {
  description: 'Dados do museu',
  content: {
    'application/json': {
      example: {
        museum: {
          id: 1,
          ...museumFields,
          imageId: 5,
          image: { id: 5, name: 'fachada.jpg', credit: 'Foto: Ana Silva, CC BY 4.0' },
        },
      },
    },
  },
};

const error = (description: string, message: string) => ({
  description,
  content: { 'application/json': { example: { error: message } } },
});

const onlyAdmin = {
  '401': error('Sem sessão', 'Sessão inválida ou expirada'),
  '403': error('Não é Administrador', 'Sem permissão para esta operação'),
};

export const museumPaths = {
  '/museum': {
    get: {
      summary: 'Dados do museu (público; null se ainda não foram preenchidos)',
      responses: { '200': museumResponse },
    },
    put: {
      summary: 'Guardar os dados do museu (Admin)',
      security: [{ session: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: Object.keys(museumFields),
              properties: Object.fromEntries(
                Object.keys(museumFields).map((name) => [name, { type: 'string' }]),
              ),
            },
            example: museumFields,
          },
        },
      },
      responses: {
        '200': museumResponse,
        '400': error('Dados inválidos', 'Dados inválidos'),
        ...onlyAdmin,
      },
    },
  },
  '/museum/image': {
    put: {
      summary: 'Trocar a imagem de apresentação (Admin)',
      security: [{ session: [] }],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['image'],
              properties: {
                image: {
                  type: 'string',
                  format: 'binary',
                  description: 'JPEG, PNG ou WebP, até 4 MB',
                },
                credit: { type: 'string', description: 'Autor e licença' },
              },
            },
          },
        },
      },
      responses: {
        '200': museumResponse,
        '400': error('Não é uma imagem aceite', 'A imagem tem de ser JPEG, PNG ou WebP'),
        '409': error('Museu por preencher', 'Guarde primeiro os dados do museu'),
        '413': error('Imagem demasiado grande', 'A imagem não pode ter mais de 4 MB'),
        ...onlyAdmin,
      },
    },
  },
  '/files/{id}': {
    get: {
      summary: 'Conteúdo de um ficheiro. Os de rascunhos exigem sessão do backoffice',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: {
        '200': {
          description: 'O ficheiro',
          content: { 'image/*': { schema: { type: 'string', format: 'binary' } } },
        },
        '401': error('Não é público e não há sessão', 'Sessão inválida ou expirada'),
        '404': error('Não existe', 'Ficheiro não encontrado'),
      },
    },
  },
};

import { errorResponse, jsonExample, pathId, queryParam, staffErrors } from './helpers.js';

const fields = {
  name: 'Caderno do museu',
  description: 'Caderno de capa dura, com 120 páginas.',
  category: 'STATIONERY',
  price: 9.9,
  stock: 25,
};
const product = {
  id: 1,
  ...fields,
  status: 'DRAFT',
  imageId: 12,
  image: { id: 12, name: 'caderno.jpg', credit: 'Foto: Ana Silva, CC BY 4.0' },
};

const ok = (example: object) => ({ description: 'Sucesso', ...jsonExample(example) });
const notFound = errorResponse('Não existe', 'Produto não encontrado');
const invalid = errorResponse('Dados inválidos', 'Dados inválidos');
const archived = errorResponse('Está arquivado', 'Recupere o produto antes de o editar');
const common = { security: [{ session: [] }], tags: ['Produtos'] };

export const productPaths = {
  '/products': {
    get: {
      summary: 'Listar produtos, com pesquisa, filtros, ordenação e paginação (Admin e Gestor)',
      ...common,
      parameters: [
        queryParam('search', 'Texto no nome ou na descrição'),
        queryParam('category', 'Categoria', ['BOOKS', 'STATIONERY', 'DECORATION', 'OTHER']),
        queryParam('status', 'Estado (sem isto, todos menos os arquivados)', [
          'DRAFT',
          'PUBLISHED',
          'ARCHIVED',
        ]),
        queryParam('sort', 'Campo de ordenação', ['name', 'price', 'stock', 'status']),
        queryParam('order', 'Sentido', ['asc', 'desc']),
        queryParam('page', 'Página, a começar em 1'),
        queryParam('pageSize', 'Produtos por página (máx. 100)'),
      ],
      responses: {
        '200': ok({ items: [product], total: 1, page: 1, pageSize: 10 }),
        '400': errorResponse('Parâmetros inválidos', 'Dados inválidos'),
        ...staffErrors,
      },
    },
    post: {
      summary: 'Criar um produto (nasce em rascunho)',
      ...common,
      requestBody: { required: true, ...jsonExample(fields) },
      responses: { '201': ok({ product }), '400': invalid, ...staffErrors },
    },
  },
  '/products/{id}': {
    get: {
      summary: 'Obter um produto',
      ...common,
      parameters: [pathId],
      responses: { '200': ok({ product }), '404': notFound, ...staffErrors },
    },
    put: {
      summary: 'Editar um produto',
      description:
        'previousStock é o stock que se estava a ver. Se stock for igual, o stock não é alterado; se for diferente e tiver havido vendas entretanto, responde 409.',
      ...common,
      parameters: [pathId],
      requestBody: { required: true, ...jsonExample({ ...fields, previousStock: 20 }) },
      responses: {
        '200': ok({ product }),
        '400': invalid,
        '404': notFound,
        '409': errorResponse(
          'Está arquivado, ou o stock mudou entretanto',
          'O stock mudou entretanto: são agora 18. Volte a abrir o produto para o alterar',
        ),
        ...staffErrors,
      },
    },
    delete: {
      summary: 'Apagar um produto, ou arquivar se já foi encomendado',
      ...common,
      parameters: [pathId],
      responses: { '200': ok({ result: 'archived' }), '404': notFound, ...staffErrors },
    },
  },
  '/products/{id}/image': {
    put: {
      summary: 'Definir ou trocar a imagem do produto',
      ...common,
      parameters: [pathId],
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
        '200': ok({ product }),
        '400': errorResponse('Não é uma imagem aceite', 'A imagem tem de ser JPEG, PNG ou WebP'),
        '404': notFound,
        '409': archived,
        '413': errorResponse('Demasiado grande', 'O ficheiro não pode ter mais de 4 MB'),
        ...staffErrors,
      },
    },
  },
  '/products/{id}/status': {
    patch: {
      summary: 'Publicar, despublicar ou recuperar um arquivado',
      ...common,
      parameters: [pathId],
      requestBody: { required: true, ...jsonExample({ status: 'PUBLISHED' }) },
      responses: {
        '200': ok({ product: { ...product, status: 'PUBLISHED' }, warnings: [] }),
        '400': errorResponse('Estado inválido', 'Dados inválidos'),
        '404': notFound,
        ...staffErrors,
      },
    },
  },
};

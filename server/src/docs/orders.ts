import { errorResponse, jsonExample, pathId, queryParam, staffErrors } from './helpers.js';

const customer = { customerName: 'Ana Silva', email: 'ana@example.com' };
const order = {
  id: 128,
  ...customer,
  total: 19.8,
  status: 'CONFIRMED',
  createdAt: '2027-01-05T15:30:00.000Z',
  items: [{ id: 301, name: 'Caderno do museu', unitPrice: 9.9, quantity: 2 }],
};

export const orderPaths = {
  '/visit/orders': {
    get: {
      summary: 'Encomendas da visita em curso (público)',
      description: 'Lista vazia se não houver visita.',
      tags: ['Encomendas'],
      responses: { '200': { description: 'Sucesso', ...jsonExample({ orders: [order] }) } },
    },
    post: {
      summary: 'Finalizar uma encomenda, com pagamento simulado (público)',
      description:
        'O preço e o stock são validados numa transação. total é o valor que o visitante viu: se os preços mudaram, responde 409 e nada é gravado. Se não houver visita, começa uma.',
      tags: ['Encomendas'],
      requestBody: {
        required: true,
        ...jsonExample({ ...customer, items: [{ id: 1, quantity: 2 }], total: 19.8 }),
      },
      responses: {
        '201': { description: 'Encomenda confirmada', ...jsonExample({ order }) },
        '400': errorResponse('Dados inválidos', 'Dados inválidos'),
        '409': errorResponse(
          'Falta stock, produto retirado da loja ou preço alterado',
          '"Caderno do museu": só há 1 em stock. Reveja o carrinho',
        ),
      },
    },
  },
  '/orders': {
    get: {
      summary: 'Listar encomendas, com pesquisa e filtros (Admin e Gestor)',
      tags: ['Encomendas'],
      security: [{ session: [] }],
      parameters: [
        queryParam('search', 'Número, nome ou email'),
        queryParam('status', 'Estado', ['CONFIRMED', 'READY', 'DELIVERED']),
        queryParam('from', 'Desde este dia (AAAA-MM-DD)'),
        queryParam('to', 'Até este dia, inclusive (AAAA-MM-DD)'),
        queryParam('sort', 'Campo de ordenação', ['createdAt', 'customerName', 'total', 'status']),
        queryParam('order', 'Sentido', ['asc', 'desc']),
        queryParam('page', 'Página, a começar em 1'),
        queryParam('pageSize', 'Encomendas por página (máx. 100)'),
      ],
      responses: {
        '200': {
          description: 'Sucesso',
          ...jsonExample({ items: [order], total: 1, page: 1, pageSize: 10 }),
        },
        '400': errorResponse('Parâmetros inválidos', 'Dados inválidos'),
        ...staffErrors,
      },
    },
  },
  '/orders/{id}/status': {
    patch: {
      summary: 'Avançar o estado: confirmada → pronta → entregue (Admin e Gestor)',
      tags: ['Encomendas'],
      security: [{ session: [] }],
      parameters: [pathId],
      requestBody: { required: true, ...jsonExample({ status: 'READY' }) },
      responses: {
        '200': { description: 'Sucesso', ...jsonExample({ order: { ...order, status: 'READY' } }) },
        '400': errorResponse('Estado inválido', 'Dados inválidos'),
        '404': errorResponse('Não existe', 'Encomenda não encontrada'),
        '409': errorResponse(
          'Não é o passo seguinte',
          'A encomenda está confirmada: não pode passar a entregue',
        ),
        ...staffErrors,
      },
    },
  },
};

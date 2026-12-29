import { errorResponse, jsonExample } from './helpers.js';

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
};

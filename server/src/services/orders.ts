/** Regras das encomendas (docs/regras-negocio.md). O preço e o stock decidem-se sempre aqui. */
import { Prisma, type OrderStatus } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { notifyManagers, notifyVisitor } from '../sockets/index.js';
import { HttpError } from './errors.js';

export interface OrderData {
  customerName: string;
  email: string;
  items: { id: number; quantity: number }[];
  /** Total que o visitante viu, em euros. */
  total: number;
}

export const orderFields = {
  id: true,
  customerName: true,
  email: true,
  total: true,
  status: true,
  createdAt: true,
  items: { select: { id: true, name: true, unitPrice: true, quantity: true } },
} satisfies Prisma.OrderSelect;

type OrderRow = Prisma.OrderGetPayload<{ select: typeof orderFields }>;

/** Os Decimal da base de dados iriam como texto no JSON. */
export const presentOrder = (order: OrderRow) => ({
  ...order,
  total: Number(order.total),
  items: order.items.map((item) => ({ ...item, unitPrice: Number(item.unitPrice) })),
});

const euros = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });

/**
 * Desconta o stock e cria a encomenda, tudo ou nada. O "stock >= quantidade" vai na condição do
 * próprio UPDATE: se duas pessoas comprarem a última unidade ao mesmo tempo, a base de dados
 * bloqueia a linha, a segunda espera e já não encontra stock.
 */
export async function createOrder(sessionId: string, { items, total, ...customer }: OrderData) {
  // Sempre pela mesma ordem: duas compras com os mesmos produtos não ficam à espera uma da outra
  const sorted = [...items].sort((a, b) => a.id - b.id);

  const order = await prisma.$transaction(async (tx) => {
    for (const { id, quantity } of sorted) {
      const { count } = await tx.product.updateMany({
        where: { id, status: 'PUBLISHED', stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (!count) {
        const product = await tx.product.findUnique({ where: { id } });
        if (product?.status !== 'PUBLISHED') {
          throw new HttpError(409, 'Um dos produtos já não está à venda. Reveja o carrinho');
        }
        const left = product.stock ? `só há ${product.stock} em stock` : 'esgotou';
        throw new HttpError(409, `"${product.name}": ${left}. Reveja o carrinho`);
      }
    }

    // As linhas já estão bloqueadas: os preços não mudam até ao fim da transação
    const products = await tx.product.findMany({
      where: { id: { in: sorted.map((item) => item.id) } },
      select: { id: true, name: true, price: true },
    });
    const lines = sorted.map(({ id, quantity }) => {
      const { name, price } = products.find((product) => product.id === id)!;
      return { productId: id, name, unitPrice: price, quantity };
    });
    const realTotal = lines.reduce(
      (sum, line) => sum.plus(new Prisma.Decimal(line.unitPrice).times(line.quantity)),
      new Prisma.Decimal(0),
    );
    if (!realTotal.equals(total.toFixed(2))) {
      const now = euros.format(realTotal.toNumber());
      throw new HttpError(409, `Os preços mudaram: o total é agora ${now}. Confirme de novo`);
    }

    return tx.order.create({
      data: { ...customer, sessionId, total: realTotal, items: { create: lines } },
      select: orderFields,
    });
  });

  // Só depois de a transação terminar: uma compra desfeita não pode avisar ninguém
  notifyManagers('toast', {
    text: `Nova encomenda #${order.id} (${euros.format(Number(order.total))})`,
    to: '/admin/encomendas',
  });
  return order;
}

/** Cada estado só vem do anterior: confirmada → pronta → entregue. */
const previousStatus = { READY: 'CONFIRMED', DELIVERED: 'READY' } as const;
const statusNames: Record<OrderStatus, string> = {
  CONFIRMED: 'confirmada',
  READY: 'pronta',
  DELIVERED: 'entregue',
};

export async function advanceOrder(id: number, status: keyof typeof previousStatus) {
  // O estado na condição impede saltar passos ou avançar duas vezes, mesmo com dois funcionários
  const { count } = await prisma.order.updateMany({
    where: { id, status: previousStatus[status] },
    data: { status },
  });
  const found = await prisma.order.findUnique({
    where: { id },
    select: { ...orderFields, sessionId: true },
  });
  if (!found) throw new HttpError(404, 'Encomenda não encontrada');
  const { sessionId, ...order } = found;
  if (!count) {
    throw new HttpError(
      409,
      `A encomenda está ${statusNames[order.status]}: não pode passar a ${statusNames[status]}`,
    );
  }
  if (status === 'READY') {
    notifyVisitor(sessionId, 'toast', {
      text: `A sua encomenda #${id} está pronta a levantar`,
      to: '/encomendas',
    });
  }
  return presentOrder(order);
}

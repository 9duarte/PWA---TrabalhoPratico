/** Regras dos produtos da loja (docs/regras-negocio.md). */
import type { ProductCategory } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';
import type { readImage } from './files.js';

export interface ProductData {
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  stock: number;
}

const serializable = { isolationLevel: 'Serializable' } as const;
const notFound = () => new HttpError(404, 'Produto não encontrado');

function assertEditable(product: { status: string } | null): asserts product {
  if (!product) throw notFound();
  if (product.status === 'ARCHIVED') {
    throw new HttpError(409, 'Recupere o produto antes de o editar');
  }
}

/**
 * Altera os dados. O stock só muda se quem edita o mudou, e só se ainda for o que estava a ver
 * (previousStock): senão, guardar o formulário desfazia as vendas feitas entretanto.
 */
export function editProduct(
  id: number,
  { stock, ...data }: ProductData,
  previousStock: number,
): Promise<void> {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id },
      select: { status: true, stock: true },
    });
    assertEditable(product);

    const stockChanged = stock !== previousStock;
    if (stockChanged && product.stock !== previousStock) {
      throw new HttpError(
        409,
        `O stock mudou entretanto: são agora ${product.stock}. Volte a abrir o produto para o alterar`,
      );
    }
    await tx.product.update({ where: { id }, data: stockChanged ? { ...data, stock } : data });
  }, serializable);
}

/** Também recupera um produto arquivado. */
export async function setProductStatus(id: number, status: 'DRAFT' | 'PUBLISHED') {
  const { count } = await prisma.product.updateMany({ where: { id }, data: { status } });
  if (!count) throw notFound();
}

export function setProductImage(id: number, image: Awaited<ReturnType<typeof readImage>>) {
  // Tudo ou nada: a imagem anterior só sai quando a nova já está ligada ao produto
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id },
      select: { status: true, imageId: true },
    });
    assertEditable(product);

    const file = await tx.file.create({ data: image, select: { id: true } });
    await tx.product.update({ where: { id }, data: { imageId: file.id } });
    if (product.imageId) await tx.file.delete({ where: { id: product.imageId } });
  });
}

/** Um produto já encomendado fica arquivado: sai da loja, mas as encomendas mantêm-se. */
export function deleteProduct(id: number): Promise<'deleted' | 'archived'> {
  // Serializável: uma encomenda feita a meio não pode perder o produto
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id },
      select: { imageId: true, _count: { select: { orderItems: true } } },
    });
    if (!product) throw notFound();

    if (product._count.orderItems) {
      await tx.product.update({ where: { id }, data: { status: 'ARCHIVED' } });
      return 'archived';
    }
    await tx.product.delete({ where: { id } });
    if (product.imageId) await tx.file.delete({ where: { id: product.imageId } });
    return 'deleted';
  }, serializable);
}

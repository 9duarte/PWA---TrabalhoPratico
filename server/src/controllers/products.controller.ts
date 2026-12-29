import type { Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';
import { readImage } from '../services/files.js';
import {
  deleteProduct,
  editProduct,
  setProductImage,
  setProductStatus,
} from '../services/products.js';

export const productCategories = ['BOOKS', 'STATIONERY', 'DECORATION', 'OTHER'] as const;

const id = z.coerce.number().int().positive();

const listSchema = z.object({
  search: z.string().trim().max(100).default(''),
  category: z.enum(productCategories).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  sort: z.enum(['name', 'price', 'stock', 'status']).default('name'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

const stock = z.number().int().min(0).max(100_000);

// O estado não se escolhe aqui: o Zod descarta-o
const productSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().min(1).max(5000),
  category: z.enum(productCategories),
  // Em euros, com dois decimais no máximo
  price: z.number().min(0.01).max(99_999.99).multipleOf(0.01),
  stock,
});

const withImage = {
  image: { select: { id: true, name: true, credit: true } },
} satisfies Prisma.ProductInclude;

/** O Decimal da base de dados iria como texto no JSON. */
export const presentProduct = <T extends { price: Prisma.Decimal }>(product: T) => ({
  ...product,
  price: Number(product.price),
});

async function findProduct(productId: number) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: withImage,
  });
  if (!product) throw new HttpError(404, 'Produto não encontrado');
  return presentProduct(product);
}

export async function listProducts(req: Request, res: Response) {
  const { search, category, status, sort, order, page, pageSize } = listSchema.parse(req.query);
  const where: Prisma.ProductWhereInput = {
    category,
    // Os arquivados só aparecem quando se pedem
    status: status ?? { not: 'ARCHIVED' },
    OR: search
      ? [{ name: { contains: search } }, { description: { contains: search } }]
      : undefined,
  };
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: withImage,
      // O id desempata, para o mesmo produto não aparecer em duas páginas
      orderBy: [{ [sort]: order }, { id: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);
  res.json({ items: products.map(presentProduct), total, page, pageSize });
}

export async function getProduct(req: Request, res: Response) {
  res.json({ product: await findProduct(id.parse(req.params.id)) });
}

export async function createProduct(req: Request, res: Response) {
  const product = await prisma.product.create({
    data: productSchema.parse(req.body),
    include: withImage,
  });
  res.status(201).json({ product: presentProduct(product) });
}

export async function updateProduct(req: Request, res: Response) {
  const productId = id.parse(req.params.id);
  const { previousStock, ...data } = productSchema.extend({ previousStock: stock }).parse(req.body);
  await editProduct(productId, data, previousStock);
  res.json({ product: await findProduct(productId) });
}

export async function changeProductStatus(req: Request, res: Response) {
  const productId = id.parse(req.params.id);
  const { status } = z.object({ status: z.enum(['DRAFT', 'PUBLISHED']) }).parse(req.body);
  await setProductStatus(productId, status);
  const product = await findProduct(productId);
  const soldOut = status === 'PUBLISHED' && product.stock === 0;
  res.json({
    product,
    warnings: soldOut ? ['Não tem stock: aparece na loja como esgotado'] : [],
  });
}

export async function saveProductImage(req: Request, res: Response) {
  const productId = id.parse(req.params.id);
  await setProductImage(productId, await readImage(req));
  res.json({ product: await findProduct(productId) });
}

export async function removeProduct(req: Request, res: Response) {
  res.json({ result: await deleteProduct(id.parse(req.params.id)) });
}

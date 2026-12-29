/** Loja do guia: só os produtos publicados. */
import type { Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';
import { presentProduct, productCategories } from './products.controller.js';

const id = z.coerce.number().int().positive();

const listSchema = z.object({
  search: z.string().trim().max(100).default(''),
  category: z.enum(productCategories).optional(),
  // Os produtos do carrinho, por exemplo "3,7"
  ids: z
    .string()
    .transform((text) => text.split(',').map(Number))
    .pipe(z.array(z.number().int().positive()).max(50))
    .optional(),
});

const productFields = {
  id: true,
  name: true,
  description: true,
  category: true,
  price: true,
  stock: true,
  image: { select: { id: true, credit: true } },
} satisfies Prisma.ProductSelect;

export async function listGuideProducts(req: Request, res: Response) {
  const { search, category, ids } = listSchema.parse(req.query);
  const products = await prisma.product.findMany({
    where: {
      status: 'PUBLISHED',
      category,
      id: ids && { in: ids },
      OR: search
        ? [{ name: { contains: search } }, { description: { contains: search } }]
        : undefined,
    },
    select: productFields,
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
  });
  res.json({ products: products.map(presentProduct) });
}

export async function getGuideProduct(req: Request, res: Response) {
  const product = await prisma.product.findFirst({
    where: { id: id.parse(req.params.id), status: 'PUBLISHED' },
    select: productFields,
  });
  if (!product) throw new HttpError(404, 'Produto não encontrado');
  res.json({ product: presentProduct(product) });
}

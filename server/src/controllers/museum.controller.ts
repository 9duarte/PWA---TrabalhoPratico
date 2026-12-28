import type { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';
import { readImage } from '../services/files.js';

// Só existe um museu
const MUSEUM_ID = 1;

const museumSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().min(1).max(5000),
  email: z.string().trim().pipe(z.email().max(190)),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d ]{9,20}$/),
  openingHours: z.string().trim().min(1).max(190),
});

// O conteúdo da imagem não vai no JSON: pede-se em /files/:id
const withImage = { image: { select: { id: true, name: true, credit: true } } };

const findMuseum = () => prisma.museum.findUnique({ where: { id: MUSEUM_ID }, include: withImage });

/** Público: o guia também precisa destes dados. Devolve null enquanto não forem preenchidos. */
export async function getMuseum(_req: Request, res: Response) {
  res.json({ museum: await findMuseum() });
}

/** Cria a linha na primeira vez e altera-a nas seguintes. */
export async function saveMuseum(req: Request, res: Response) {
  const data = museumSchema.parse(req.body);
  const museum = await prisma.museum.upsert({
    where: { id: MUSEUM_ID },
    create: { id: MUSEUM_ID, ...data },
    update: data,
    include: withImage,
  });
  res.json({ museum });
}

export async function saveMuseumImage(req: Request, res: Response) {
  const image = await readImage(req);

  // Tudo ou nada: a imagem anterior só sai quando a nova já está ligada ao museu
  await prisma.$transaction(async (tx) => {
    const museum = await tx.museum.findUnique({ where: { id: MUSEUM_ID } });
    if (!museum) throw new HttpError(409, 'Guarde primeiro os dados do museu');

    const file = await tx.file.create({ data: image, select: { id: true } });
    await tx.museum.update({ where: { id: MUSEUM_ID }, data: { imageId: file.id } });
    if (museum.imageId) await tx.file.delete({ where: { id: museum.imageId } });
  });
  res.json({ museum: await findMuseum() });
}

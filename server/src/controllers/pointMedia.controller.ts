import type { Request, Response } from 'express';
import { z } from 'zod';
import type { SessionUser } from '../middleware/auth.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from '../services/errors.js';
import { readImage, readPdf } from '../services/files.js';
import { assertEditable } from '../services/points.js';

const id = z.coerce.number().int().positive();

/** Sem o conteúdo dos ficheiros, que se pede em /files/:id. */
export const fileSummary = { id: true, kind: true, name: true, credit: true } as const;

export const pointMedia = {
  image: { select: fileSummary },
  attachments: { select: fileSummary, orderBy: { id: 'asc' as const } },
  videos: { orderBy: { id: 'asc' as const } },
};

/** Confirma que o ponto existe e que este perfil o pode alterar. */
async function editablePoint(req: Request, res: Response) {
  const point = await prisma.point.findUnique({ where: { id: id.parse(req.params.id) } });
  if (!point) throw new HttpError(404, 'Ponto não encontrado');
  assertEditable((res.locals.user as SessionUser).role, point.status);
  return point;
}

const sendMedia = async (res: Response, pointId: number, status = 200) => {
  const media = await prisma.point.findUnique({ where: { id: pointId }, select: pointMedia });
  res.status(status).json({ media });
};

export async function getMedia(req: Request, res: Response) {
  await sendMedia(res, id.parse(req.params.id));
}

/** Define ou troca a imagem principal. */
export async function setImage(req: Request, res: Response) {
  const point = await editablePoint(req, res);
  const image = await readImage(req);
  // Tudo ou nada: a anterior só sai quando a nova já está ligada ao ponto
  await prisma.$transaction(async (tx) => {
    const file = await tx.file.create({ data: image, select: { id: true } });
    await tx.point.update({ where: { id: point.id }, data: { imageId: file.id } });
    if (point.imageId) await tx.file.delete({ where: { id: point.imageId } });
  });
  await sendMedia(res, point.id);
}

const addAttachment = (read: typeof readImage | typeof readPdf) =>
  async function (req: Request, res: Response) {
    const point = await editablePoint(req, res);
    const file = await read(req);
    await prisma.file.create({ data: { ...file, pointId: point.id }, select: { id: true } });
    await sendMedia(res, point.id, 201);
  };

export const addGalleryImage = addAttachment(readImage);
export const addDocument = addAttachment(readPdf);

export async function removeAttachment(req: Request, res: Response) {
  const point = await editablePoint(req, res);
  // O ponto na condição impede apagar ficheiros de outros conteúdos
  const { count } = await prisma.file.deleteMany({
    where: { id: id.parse(req.params.fileId), pointId: point.id },
  });
  if (!count) throw new HttpError(404, 'Ficheiro não encontrado');
  await sendMedia(res, point.id);
}

const videoSchema = z.object({
  // Só http(s): impede ligações "javascript:" no guia
  url: z.url({ protocol: /^https?$/ }).max(190),
  title: z.string().trim().max(150).optional(),
});

export async function addVideo(req: Request, res: Response) {
  const point = await editablePoint(req, res);
  const data = videoSchema.parse(req.body);
  await prisma.videoLink.create({ data: { ...data, pointId: point.id } });
  await sendMedia(res, point.id, 201);
}

export async function removeVideo(req: Request, res: Response) {
  const point = await editablePoint(req, res);
  const { count } = await prisma.videoLink.deleteMany({
    where: { id: id.parse(req.params.videoId), pointId: point.id },
  });
  if (!count) throw new HttpError(404, 'Vídeo não encontrado');
  await sendMedia(res, point.id);
}

import { readFile, rm } from 'node:fs/promises';
import type { Request } from 'express';
import formidable from 'formidable';
import { z } from 'zod';
import { HttpError } from './errors.js';

/** Limite por ficheiro. A Vercel recusa pedidos acima de 4,5 MB. */
export const MAX_FILE_SIZE = 4 * 1024 * 1024;

const creditSchema = z.string().trim().max(190).default('');

/** Tipo real da imagem, pelos primeiros bytes: o nome e o tipo enviados podem ser falsos. */
export function detectImageType(data: Uint8Array): string | null {
  const text = (start: number, end: number) =>
    Buffer.from(data.subarray(start, end)).toString('latin1');
  if (text(0, 3) === '\xff\xd8\xff') return 'image/jpeg';
  if (text(0, 8) === '\x89PNG\r\n\x1a\n') return 'image/png';
  if (text(0, 4) === 'RIFF' && text(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

async function parseForm(req: Request) {
  try {
    return await formidable({ maxFiles: 1, maxFileSize: MAX_FILE_SIZE }).parse(req);
  } catch (err) {
    if ((err as { httpCode?: number }).httpCode === 413) {
      throw new HttpError(413, 'A imagem não pode ter mais de 4 MB');
    }
    throw new HttpError(400, 'Não foi possível ler o ficheiro enviado');
  }
}

/** Lê o campo "image" (e "credit") de um formulário multipart, pronto para gravar em File. */
export async function readImage(req: Request) {
  const [fields, files] = await parseForm(req);
  const uploads = Object.values(files).flatMap((list) => list ?? []);
  try {
    const upload = files.image?.[0];
    if (!upload) throw new HttpError(400, 'Falta a imagem');

    const data = new Uint8Array(await readFile(upload.filepath));
    const mimeType = detectImageType(data);
    if (!mimeType) throw new HttpError(400, 'A imagem tem de ser JPEG, PNG ou WebP');

    return {
      kind: 'IMAGE' as const,
      name: (upload.originalFilename ?? 'imagem').slice(0, 190),
      mimeType,
      size: data.length,
      data,
      credit: creditSchema.parse(fields.credit?.[0]) || null,
    };
  } finally {
    // O formidable guarda os ficheiros na pasta temporária do sistema
    await Promise.all(uploads.map((file) => rm(file.filepath, { force: true })));
  }
}

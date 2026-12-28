import type { Request, Response } from 'express';
import { findVisitor, startVisitor } from '../services/visitor.js';

const present = ({
  expiresAt,
  activeTrailId,
}: {
  expiresAt: Date;
  activeTrailId: number | null;
}) => ({
  expiresAt,
  activeTrailId,
});

export async function getVisit(req: Request, res: Response) {
  const session = await findVisitor(req);
  res.json({ session: session && present(session) });
}

/** Inicia a visita; se já houver uma válida, mantém-na. */
export async function startVisit(req: Request, res: Response) {
  const current = await findVisitor(req);
  const session = current ?? (await startVisitor(res));
  res.status(current ? 200 : 201).json({ session: present(session) });
}

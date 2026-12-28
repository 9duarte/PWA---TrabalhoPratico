import type { ContentStatus } from './content';

/** Resumo de um ponto, para mostrar dentro de um percurso. */
export interface TrailPoint {
  id: number;
  code: string;
  title: string;
  status: ContentStatus;
  room: { name: string; status: ContentStatus };
}

export interface Trail {
  id: number;
  name: string;
  description: string;
  durationMinutes: number;
  status: ContentStatus;
  /** Pela ordem da visita. */
  points: TrailPoint[];
}

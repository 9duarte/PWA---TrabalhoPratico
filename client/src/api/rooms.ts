import type { ContentStatus } from './content';

export interface Room {
  id: number;
  name: string;
  description: string;
  status: ContentStatus;
  _count: { points: number };
}

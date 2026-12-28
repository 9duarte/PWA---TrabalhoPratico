import type { ContentStatus } from './content';

export interface Challenge {
  id: number;
  title: string;
  question: string;
  explanation: string | null;
  score: number;
  status: ContentStatus;
  pointId: number;
  point: { title: string };
  options: { text: string; isCorrect: boolean }[];
  _count: { answers: number };
}

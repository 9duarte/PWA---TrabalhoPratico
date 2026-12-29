export interface Survey {
  id: number;
  overall: number;
  clarity: number;
  comment: string | null;
  createdAt: string;
}

export const ratingNames: Record<string, string> = {
  5: '5 - Muito bom',
  4: '4 - Bom',
  3: '3 - Razoável',
  2: '2 - Mau',
  1: '1 - Muito mau',
};

import { categoryNames } from './points';

export type Category = keyof typeof categoryNames;

export interface GuidePointSummary {
  id: number;
  code: string;
  title: string;
  category: Category;
  imageId: number | null;
  room: { name: string };
}

export interface GuidePoint {
  id: number;
  code: string;
  title: string;
  description: string;
  category: Category;
  layout: 'HERO' | 'SIDE_BY_SIDE';
  sections: { key: string; visible: boolean }[];
  room: { id: number; name: string };
  image: { id: number; name: string; credit: string | null } | null;
  attachments: { id: number; kind: 'IMAGE' | 'PDF'; name: string; credit: string | null }[];
  videos: { id: number; url: string; title: string | null }[];
}

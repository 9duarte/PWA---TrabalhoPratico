import type { GuidePoint } from './guide';
import type { Point } from './points';

export type Layout = GuidePoint['layout'];
export type Section = GuidePoint['sections'][number];

export interface PointWithLayout extends Point {
  layout: Layout;
}

export const layoutNames: Record<Layout, string> = {
  HERO: 'Imagem em destaque',
  SIDE_BY_SIDE: 'Imagem e texto lado a lado',
};

export const sectionNames: Record<string, string> = {
  description: 'Descrição',
  gallery: 'Galeria',
  video: 'Vídeos',
  documents: 'Documentos',
  challenges: 'Desafios',
};

/** As restantes têm de aparecer: sem os desafios, não se conseguia concluir um percurso. */
export const optionalSections = ['gallery', 'video', 'documents'];

/** Secções guardadas, sem chaves desconhecidas e com as que faltarem no fim. */
export function completeSections(saved: Section[]): Section[] {
  const known = saved.filter((section) => section.key in sectionNames);
  const missing = Object.keys(sectionNames).filter(
    (key) => !known.some((section) => section.key === key),
  );
  return [...known, ...missing.map((key) => ({ key, visible: true }))];
}

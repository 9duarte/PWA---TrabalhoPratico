/** Estado de publicação, comum a salas, percursos e produtos. */
export type ContentStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export const contentStatusNames: Record<ContentStatus, string> = {
  DRAFT: 'Rascunho',
  PUBLISHED: 'Publicado',
  ARCHIVED: 'Arquivado',
};

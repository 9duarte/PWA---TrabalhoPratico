export const categoryNames = {
  PAINTING: 'Pintura',
  SCULPTURE: 'Escultura',
  HISTORY: 'História',
  ARCHAEOLOGY: 'Arqueologia',
  CERAMICS: 'Cerâmica',
  CONTEMPORARY_ART: 'Arte contemporânea',
};

export const statusNames = { DRAFT: 'Rascunho', PUBLISHED: 'Publicado', ARCHIVED: 'Arquivado' };

export interface Room {
  id: number;
  name: string;
  status: keyof typeof statusNames;
}

export interface Point {
  id: number;
  code: string;
  title: string;
  description: string;
  category: keyof typeof categoryNames;
  status: keyof typeof statusNames;
  roomId: number;
  room: Room;
}

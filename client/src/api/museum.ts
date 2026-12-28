export interface Museum {
  name: string;
  description: string;
  email: string;
  phone: string;
  openingHours: string;
  image: { id: number; name: string; credit: string | null } | null;
}

/** Endereço de um ficheiro guardado na base de dados. */
export const fileUrl = (id: number) => `/api/files/${id}`;

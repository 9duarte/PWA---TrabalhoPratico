/** Extrai o código de um ponto do texto lido: a ligação do QR ou o código escrito à mão. */
export function readPointCode(text: string): string | null {
  const value = text.trim();
  const match = /\/p\/([A-Za-z0-9]+)\/?(?:[?#].*)?$/.exec(value);
  const code = (match ? match[1]! : value).toUpperCase();
  return /^[A-Z0-9]{4,20}$/.test(code) ? code : null;
}

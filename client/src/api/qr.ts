/** Endereço público de um ponto. Usa o código, que não muda: os QR impressos continuam válidos. */
export const pointUrl = (code: string) => `${window.location.origin}/p/${code}`;

/** Imagem do QR gerada pela API goqr.me. */
export const qrImageUrl = (text: string, size = 300) =>
  `https://api.qrserver.com/v1/create-qr-code/?${new URLSearchParams({
    size: `${size}x${size}`,
    margin: '10',
    data: text,
  })}`;

import { useState } from 'react';
import type { Point } from '../api/points';
import { pointUrl, qrImageUrl } from '../api/qr';
import { Alert } from './Alert';

export function PointQr({ point, onClose }: { point: Point; onClose: () => void }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const url = pointUrl(point.code);

  async function copy() {
    setError('');
    try {
      await navigator.clipboard.writeText(url);
      setMessage('Ligação copiada');
    } catch {
      setError('Não foi possível copiar. Selecione a ligação à mão');
    }
  }

  async function download() {
    setError('');
    try {
      // O atributo download é ignorado noutro domínio, por isso descarrega-se primeiro
      const res = await fetch(qrImageUrl(url, 600));
      if (!res.ok) throw new Error();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(await res.blob());
      link.download = `qr-${point.code}.png`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      setError('Não foi possível descarregar a imagem');
    }
  }

  return (
    <section className="card flex flex-col items-center gap-3 text-center">
      <h2 className="font-semibold">{point.title}</h2>
      <img src={qrImageUrl(url)} alt={`QR Code de ${point.title}`} width={300} height={300} />
      <p className="text-sm">
        Código manual: <strong className="font-mono text-lg">{point.code}</strong>
      </p>
      <p className="text-sm break-all">{url}</p>
      {point.status !== 'PUBLISHED' && (
        <p className="text-sm">Os visitantes só veem este ponto depois de publicado.</p>
      )}
      <Alert kind="success" text={message} />
      <Alert text={error} />
      <div className="flex flex-wrap justify-center gap-2">
        <button className="btn btn-primary" onClick={() => void download()}>
          Descarregar
        </button>
        <button className="btn btn-secondary" onClick={() => void copy()}>
          Copiar ligação
        </button>
        <button className="btn btn-secondary" onClick={onClose}>
          Fechar
        </button>
      </div>
    </section>
  );
}

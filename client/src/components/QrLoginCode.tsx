import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { api } from '../api/http';
import { Alert } from './Alert';

/** Mostra um QR para iniciar a sessão atual noutro dispositivo. */
export function QrLoginCode() {
  const [image, setImage] = useState('');
  const [left, setLeft] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  async function generate() {
    setError('');
    try {
      const { code, seconds } = await api<{ code: string; seconds: number }>(
        '/auth/qr-code',
        'POST',
        {},
      );
      // Gerado no próprio browser: o código nunca sai para um serviço externo.
      // Vai depois do "#", que não fica nos registos do servidor
      setImage(
        await QRCode.toDataURL(`${window.location.origin}/login/qr#${code}`, { width: 260 }),
      );
      setLeft(seconds);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <section className="card space-y-3 text-center">
      <h2 className="font-semibold">Iniciar sessão noutro dispositivo</h2>
      {left > 0 && (
        <>
          <img src={image} alt="QR Code para iniciar sessão" className="mx-auto rounded-lg" />
          <p className="text-sm">Válido durante {left} segundos, só para um dispositivo.</p>
        </>
      )}
      <p className="text-sm">Não o mostre a ninguém: quem o ler entra na sua conta.</p>
      <Alert text={error} />
      <button className="btn btn-primary" onClick={() => void generate()}>
        {image ? 'Gerar novo código' : 'Gerar QR Code'}
      </button>
    </section>
  );
}

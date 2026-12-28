import { lazy, Suspense, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { readPointCode } from '../../api/qrCode';
import { Alert } from '../../components/Alert';
import { Field } from '../../components/Field';
import { Loading } from '../../components/Loading';

// O leitor é pesado: só se carrega quando esta página abre
const QrCamera = lazy(() => import('../../components/QrCamera'));

export default function QrReaderPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [cameraError, setCameraError] = useState('');

  function open(text: string) {
    const code = readPointCode(text);
    if (code) void navigate(`/p/${code}`);
    else setError('Este código não é de um ponto do museu');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    open(String(new FormData(event.currentTarget).get('code')));
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1>Ler QR</h1>
      <Suspense fallback={<Loading />}>
        <QrCamera
          onRead={open}
          onError={() => setCameraError('Sem acesso à câmara. Escreva o código em baixo')}
        />
      </Suspense>
      <Alert text={cameraError} />
      <form onSubmit={handleSubmit} className="card space-y-3">
        <Field
          label="Ou escreva o código que está junto da peça"
          name="code"
          autoCapitalize="characters"
          autoComplete="off"
          maxLength={20}
          required
        />
        <Alert text={error} />
        <button className="btn btn-primary">Abrir</button>
      </form>
    </main>
  );
}

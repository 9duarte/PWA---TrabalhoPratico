import { lazy, Suspense, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { api } from '../../api/http';
import { Alert } from '../../components/Alert';
import { CenteredCard } from '../../components/CenteredCard';
import { Loading } from '../../components/Loading';
import type { User } from '../../contexts/AuthContext';
import { useAuth } from '../../hooks/useAuth';

const QrCamera = lazy(() => import('../../components/QrCamera'));

export default function LoginQrPage() {
  const { user, loading, setUser } = useAuth();
  // Preenchido quando o QR é aberto com a câmara do telemóvel
  const code = useLocation().hash.slice(1);
  const [error, setError] = useState('');
  const sending = useRef(false);

  if (loading) return <Loading />;
  if (user) return <Navigate to="/admin" replace />;

  async function enter(value: string) {
    // A câmara lê o mesmo código várias vezes seguidas
    if (sending.current) return;
    sending.current = true;
    setError('');
    try {
      setUser((await api<{ user: User }>('/auth/qr', 'POST', { code: value })).user);
    } catch (err) {
      setError((err as Error).message);
      sending.current = false;
    }
  }

  return (
    <CenteredCard title="Entrar com QR Code">
      {code ? (
        // Pede confirmação: abrir uma ligação não chega para iniciar sessão
        <button className="btn btn-primary w-full" onClick={() => void enter(code)}>
          Entrar neste dispositivo
        </button>
      ) : (
        <>
          <p className="text-sm">
            No dispositivo onde já tem sessão, abra o seu perfil e gere o QR Code.
          </p>
          <Suspense fallback={<Loading />}>
            <QrCamera
              onRead={(text) => {
                const value = text.split('/login/qr#')[1];
                if (value) void enter(value);
                else setError('Este QR Code não é de início de sessão');
              }}
              onError={() => setError('Sem acesso à câmara')}
            />
          </Suspense>
        </>
      )}
      <Alert text={error} />
      <p className="text-center text-sm">
        <Link to="/login" className="link">
          Entrar com password
        </Link>
      </p>
    </CenteredCard>
  );
}

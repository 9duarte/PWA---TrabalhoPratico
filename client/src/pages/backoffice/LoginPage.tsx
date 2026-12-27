import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { useAuth } from '../../hooks/useAuth';

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const location = useLocation();
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  if (loading) return <p>A carregar…</p>;
  // Volta à página que pediu o login
  if (user) return <Navigate to={location.state?.from ?? '/admin'} replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    setSending(true);
    try {
      await login(String(form.get('identifier')), String(form.get('password')));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar');
      setSending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="card w-full max-w-sm">
        <h1 className="text-center">Acesso ao backoffice</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            Utilizador ou email
            <input name="identifier" autoComplete="username" required className="field" />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="field"
            />
          </label>
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
            >
              {error}
            </p>
          )}
          <button disabled={sending} className="btn btn-primary w-full">
            {sending ? 'A entrar…' : 'Entrar'}
          </button>
        </form>
        <p className="mt-6 flex justify-between text-sm">
          <Link to="/login/qr" className="link">
            Entrar com QR Code
          </Link>
          <Link to="/registo" className="link">
            Pedir registo
          </Link>
        </p>
      </div>
    </main>
  );
}

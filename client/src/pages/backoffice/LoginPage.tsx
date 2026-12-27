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
    <main>
      <h1>Acesso ao backoffice</h1>
      <form onSubmit={handleSubmit}>
        <p>
          <label>
            Utilizador ou email
            <br />
            <input name="identifier" autoComplete="username" required />
          </label>
        </p>
        <p>
          <label>
            Password
            <br />
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
        </p>
        {error && <p role="alert">{error}</p>}
        <button disabled={sending}>{sending ? 'A entrar…' : 'Entrar'}</button>
      </form>
      <p>
        <Link to="/login/qr">Entrar com QR Code</Link> · <Link to="/registo">Pedir registo</Link>
      </p>
    </main>
  );
}

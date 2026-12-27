import { Link, Navigate, useLocation } from 'react-router';
import { Alert } from '../../components/Alert';
import { CenteredCard } from '../../components/CenteredCard';
import { Field } from '../../components/Field';
import { useAuth } from '../../hooks/useAuth';
import { useSubmit } from '../../hooks/useSubmit';

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const location = useLocation();
  const { onSubmit, sending, error } = useSubmit((data) => login(data.identifier!, data.password!));

  if (loading) return <p>A carregar…</p>;
  // Volta à página que pediu o login
  if (user) return <Navigate to={location.state?.from ?? '/admin'} replace />;

  return (
    <CenteredCard title="Acesso ao backoffice">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Utilizador ou email" name="identifier" autoComplete="username" required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <Alert text={error} />
        <button disabled={sending} className="btn btn-primary w-full">
          {sending ? 'A entrar…' : 'Entrar'}
        </button>
      </form>
      <p className="flex justify-between text-sm">
        <Link to="/login/qr" className="link">
          Entrar com QR Code
        </Link>
        <Link to="/registo" className="link">
          Pedir registo
        </Link>
      </p>
    </CenteredCard>
  );
}

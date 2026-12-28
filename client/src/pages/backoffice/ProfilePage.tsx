import { api } from '../../api/http';
import { roleNames } from '../../api/users';
import { Alert } from '../../components/Alert';
import { Field } from '../../components/Field';
import { QrLoginCode } from '../../components/QrLoginCode';
import type { User } from '../../contexts/AuthContext';
import { useAuth } from '../../hooks/useAuth';
import { useSubmit } from '../../hooks/useSubmit';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const details = useSubmit(async (data) => {
    setUser((await api<{ user: User }>('/profile', 'PATCH', data)).user);
    return 'Dados guardados';
  });
  const password = useSubmit(async (data, form) => {
    if (data.password !== data.confirm) throw new Error('As passwords não coincidem');
    await api('/profile/password', 'PUT', data);
    form.reset();
    return 'Password alterada. As outras sessões foram terminadas';
  });

  if (!user) return null;

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1>O meu perfil</h1>
      <p className="text-sm">
        {user.username} · {roleNames[user.role]}
      </p>

      <form onSubmit={details.onSubmit} className="card space-y-4">
        <Field label="Nome" name="name" defaultValue={user.name} required />
        <Field label="Email" name="email" type="email" defaultValue={user.email} required />
        <Alert text={details.error} />
        <Alert kind="success" text={details.success} />
        <button disabled={details.sending} className="btn btn-primary">
          Guardar
        </button>
      </form>

      <form onSubmit={password.onSubmit} className="card space-y-4">
        <Field
          label="Password atual"
          name="current"
          type="password"
          autoComplete="current-password"
          required
        />
        <Field
          label="Nova password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <Field
          label="Confirmar nova password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
        />
        <Alert text={password.error} />
        <Alert kind="success" text={password.success} />
        <button disabled={password.sending} className="btn btn-primary">
          Mudar password
        </button>
      </form>

      <QrLoginCode />
    </main>
  );
}

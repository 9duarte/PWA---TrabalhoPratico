import { api } from '../api/http';
import type { Account } from '../api/users';
import { useAuth } from '../hooks/useAuth';
import { useSubmit } from '../hooks/useSubmit';
import { Alert } from './Alert';
import { Field } from './Field';
import { RoleSelect } from './RoleSelect';

interface Props {
  /** null para criar um funcionário novo. */
  account: Account | null;
  onSaved: () => void;
  onClose: () => void;
}

export function UserForm({ account, onSaved, onClose }: Props) {
  const { user: self } = useAuth();
  const isSelf = account?.id === self?.id;
  const { onSubmit, sending, error } = useSubmit(async (data) => {
    // Um campo desativado não é enviado: o próprio perfil mantém-se
    const body = { ...data, role: data.role ?? account?.role };
    await api(account ? `/users/${account.id}` : '/users', account ? 'PATCH' : 'POST', body);
    onSaved();
  });

  return (
    <form onSubmit={onSubmit} className="card grid gap-4 sm:grid-cols-2">
      <Field label="Nome" name="name" defaultValue={account?.name} required />
      <Field label="Email" name="email" type="email" defaultValue={account?.email} required />
      {!account && (
        <>
          <Field label="Utilizador" name="username" autoComplete="off" required />
          <Field
            label="Password inicial"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </>
      )}
      <label className="text-sm font-medium">
        Perfil
        <RoleSelect name="role" defaultValue={account?.role ?? 'STAFF'} disabled={isSelf} />
      </label>
      <div className="flex items-end justify-end gap-2 sm:col-span-2">
        <Alert text={error} />
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancelar
        </button>
        <button disabled={sending} className="btn btn-primary">
          Guardar
        </button>
      </div>
    </form>
  );
}

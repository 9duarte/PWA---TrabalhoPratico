import { Link } from 'react-router';
import { api } from '../../api/http';
import { Alert } from '../../components/Alert';
import { CenteredCard } from '../../components/CenteredCard';
import { Field } from '../../components/Field';
import { useSubmit } from '../../hooks/useSubmit';

export default function RegisterPage() {
  const { onSubmit, sending, error, success } = useSubmit(async (data, form) => {
    if (data.password !== data.confirm) throw new Error('As passwords não coincidem');
    const { message } = await api<{ message: string }>('/auth/register', 'POST', data);
    form.reset();
    return message;
  });

  return (
    <CenteredCard title="Pedir acesso">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Nome" name="name" autoComplete="name" required />
        <Field label="Utilizador" name="username" autoComplete="username" required />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <Field
          label="Confirmar password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
        />
        <Alert text={error} />
        <Alert kind="success" text={success} />
        <button disabled={sending} className="btn btn-primary w-full">
          Enviar pedido
        </button>
      </form>
      <p className="text-center text-sm">
        <Link to="/login" className="link">
          Voltar ao login
        </Link>
      </p>
    </CenteredCard>
  );
}

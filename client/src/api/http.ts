export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Emitido quando a API responde 401, para a aplicação esquecer o utilizador. */
export const UNAUTHORIZED_EVENT = 'api:unauthorized';

/** Pedido à API. O cookie de sessão segue automaticamente por ser a mesma origem. */
export async function api<T = void>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    throw new ApiError(res.status, data?.error ?? 'Não foi possível contactar o servidor');
  }
  return data as T;
}

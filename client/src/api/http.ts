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
  // Num formulário com ficheiros é o browser que define o Content-Type
  const isForm = body instanceof FormData;
  const isJson = body !== undefined && !isForm;
  const res = await fetch(`/api${path}`, {
    method,
    headers: isJson ? { 'Content-Type': 'application/json' } : undefined,
    body: isForm ? body : isJson ? JSON.stringify(body) : undefined,
  }).catch(() => {
    // Sem rede, o fetch falha com uma mensagem em inglês
    throw new ApiError(0, 'Sem ligação. Verifique a internet e tente novamente');
  });

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    throw new ApiError(res.status, data?.error ?? 'Não foi possível contactar o servidor');
  }
  return data as T;
}

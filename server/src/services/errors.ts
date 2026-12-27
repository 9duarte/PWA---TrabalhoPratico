/** Erro com código HTTP, tratado pelo errorHandler. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Error type for server functions.
 *
 * Thrown inside a `createServerFn` handler (or its middleware) to signal a
 * failure with an HTTP-like status. TanStack Start serializes thrown errors
 * across the server→client boundary, so the `status`/`code` fields survive and
 * the client can branch on them.
 *
 *   if (!user) throw new ServerError("Not found", { status: 404, code: "NOT_FOUND" });
 */
export class ServerError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(message: string, options: { status?: number; code?: string; cause?: unknown } = {}) {
    super(message, { cause: options.cause });
    this.name = "ServerError";
    this.status = options.status ?? 500;
    this.code = options.code;
  }

  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }
}

/** Convenience constructors for the common cases. */
export const serverError = {
  badRequest: (message = "Bad request", code?: string) =>
    new ServerError(message, { status: 400, code }),
  unauthorized: (message = "Unauthorized", code?: string) =>
    new ServerError(message, { status: 401, code }),
  forbidden: (message = "Forbidden", code?: string) =>
    new ServerError(message, { status: 403, code }),
  notFound: (message = "Not found", code?: string) =>
    new ServerError(message, { status: 404, code }),
};

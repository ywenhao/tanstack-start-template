import type { ApiErrorBody } from "#/api";

/**
 * Error thrown by the API client for any non-2xx response, network failure, or
 * timeout. Gives callers a single type to catch and branch on.
 *
 *   try {
 *     await api.get("/users/1");
 *   } catch (err) {
 *     if (err instanceof ApiError && err.status === 404) { ... }
 *   }
 */
export class ApiError extends Error {
  /** HTTP status code, or 0 for network errors / timeouts / aborts. */
  readonly status: number;
  /**
   * Business code from the `{ code, message, data }` envelope, when the failure
   * was a business error (HTTP 2xx but `code !== successCode`). Undefined for
   * HTTP/network failures.
   */
  readonly code: number | undefined;
  /** Parsed response body (JSON object, text, or undefined). */
  readonly body: ApiErrorBody | string | undefined;
  /** The request URL that failed. */
  readonly url: string;
  /** True when the failure was a timeout or abort rather than an HTTP error. */
  readonly isAbort: boolean;

  constructor(args: {
    message: string;
    status: number;
    url: string;
    code?: number;
    body?: ApiErrorBody | string;
    isAbort?: boolean;
    cause?: unknown;
  }) {
    super(args.message, { cause: args.cause });
    this.name = "ApiError";
    this.status = args.status;
    this.url = args.url;
    this.code = args.code;
    this.body = args.body;
    this.isAbort = args.isAbort ?? false;
  }

  /** True for 4xx responses (client errors). */
  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  /** True for 5xx responses (server errors). */
  get isServerError(): boolean {
    return this.status >= 500;
  }

  /**
   * True when the request succeeded at the HTTP level (2xx) but the envelope
   * reported a non-success `code`.
   */
  get isBusinessError(): boolean {
    return this.status >= 200 && this.status < 300 && this.code !== undefined;
  }
}

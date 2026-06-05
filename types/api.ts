/**
 * Shared types for the API request wrapper.
 *
 * Imported via the `#/*` alias (maps to `types/*`). The runtime client lives in
 * `@/lib/api`.
 */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type ApiResponseMode = "data" | "envelope";

/** Values accepted for query-string params. Arrays repeat the key. */
export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue | QueryValue[]>;

export interface RequestOptions extends Omit<RequestInit, "method" | "body"> {
  /** Query-string params, appended to the URL and serialized safely. */
  params?: QueryParams;
  /**
   * JSON request body. Serialized with `JSON.stringify` and sent with a
   * `Content-Type: application/json` header. Mutually exclusive with `body`.
   */
  json?: unknown;
  /** Raw body, passed straight to `fetch`. Use `json` for JSON payloads. */
  body?: BodyInit | null;
  /** Abort the request after this many milliseconds. Defaults to 30000. */
  timeoutMs?: number;
  /**
   * Return only `data` by default. Use `"envelope"` for endpoints that need the
   * full `{ code, message, data }` response.
   */
  responseMode?: ApiResponseMode;
  /**
   * Business `code` that signals success in the `{ code, message, data }`
   * envelope. When the response is an envelope whose `code` differs from this,
   * the client throws an `ApiError` (`isBusinessError`). Defaults to `0`.
   */
  successCode?: number;
}

export type DataRequestOptions = RequestOptions & { responseMode?: "data" };
export type EnvelopeRequestOptions = RequestOptions & { responseMode: "envelope" };

/** Default envelope for successful API responses. */
export interface ApiResponse<TData = unknown> {
  code: number;
  message: string;
  data: TData;
}

/** Shape of the error payload the API returns, when it sends JSON on failure. */
export interface ApiErrorBody {
  code?: number | string;
  message?: string;
  data?: unknown;
  [key: string]: unknown;
}

/**
 * Shared types for the API request wrapper.
 *
 * Imported via the `#/*` alias (maps to `types/*`). The runtime client lives in
 * `@/lib/api`.
 */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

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
}

/** Shape of the error payload the API returns, when it sends JSON on failure. */
export interface ApiErrorBody {
  message?: string;
  code?: string;
  [key: string]: unknown;
}

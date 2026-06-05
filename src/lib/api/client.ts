import type { ApiErrorBody, HttpMethod, QueryParams, RequestOptions } from "#/api";
import { siteConfig } from "@/lib/site";
import { ApiError } from "./error";

/**
 * Base URL for all requests. Resolution order:
 *   1. `VITE_API_BASE_URL` — set this to point at an external/separate API.
 *   2. The site origin (`VITE_SITE_URL`) — for same-origin `/api/*` routes.
 *
 * Resolving to an absolute origin matters for SSR: inside the server runtime a
 * bare path like "/api/users" has no origin to resolve against and `fetch`
 * throws. Using an absolute base keeps the same call working on both sides.
 */
const baseURL = (import.meta.env.VITE_API_BASE_URL?.trim() || siteConfig.url).replace(/\/+$/, "");

const DEFAULT_TIMEOUT_MS = 30_000;

function buildQueryString(params: QueryParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== null && item !== undefined) search.append(key, String(item));
      }
    } else {
      search.append(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

function resolveUrl(path: string, params?: QueryParams): string {
  // Absolute URLs pass through untouched; otherwise join onto the base.
  const isAbsolute = /^https?:\/\//i.test(path);
  const base = isAbsolute ? path : `${baseURL}${path.startsWith("/") ? path : `/${path}`}`;
  return params ? `${base}${buildQueryString(params)}` : base;
}

async function parseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (response.status === 204 || response.headers.get("content-length") === "0") {
    return undefined;
  }
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

function errorMessage(body: unknown, response: Response): string {
  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === "string" && message.length > 0) return message;
  }
  return `Request failed with status ${response.status} ${response.statusText}`.trim();
}

async function request<T>(
  method: HttpMethod,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { params, json, body, timeoutMs = DEFAULT_TIMEOUT_MS, headers, signal, ...rest } = options;

  const url = resolveUrl(path, params);

  const finalHeaders = new Headers(headers);
  let finalBody = body ?? undefined;
  if (json !== undefined) {
    finalBody = JSON.stringify(json);
    if (!finalHeaders.has("content-type")) {
      finalHeaders.set("content-type", "application/json");
    }
  }
  if (!finalHeaders.has("accept")) {
    finalHeaders.set("accept", "application/json");
  }

  // Compose a timeout signal with any caller-provided signal.
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const composedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      method,
      headers: finalHeaders,
      body: finalBody,
      signal: composedSignal,
    });
  } catch (cause) {
    const isAbort = cause instanceof DOMException && cause.name === "AbortError";
    throw new ApiError({
      message: isAbort
        ? `Request timed out or was aborted: ${url}`
        : `Network request failed: ${url}`,
      status: 0,
      url,
      isAbort,
      cause,
    });
  }

  const parsed = await parseBody(response);

  if (!response.ok) {
    throw new ApiError({
      message: errorMessage(parsed, response),
      status: response.status,
      url,
      body: parsed as ApiErrorBody | string | undefined,
    });
  }

  return parsed as T;
}

/**
 * Unified API client. All calls share the same `baseURL`, JSON handling,
 * timeout, and error translation (every failure is an {@link ApiError}).
 */
export const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>("GET", path, options),
  post: <T>(path: string, options?: RequestOptions) => request<T>("POST", path, options),
  put: <T>(path: string, options?: RequestOptions) => request<T>("PUT", path, options),
  patch: <T>(path: string, options?: RequestOptions) => request<T>("PATCH", path, options),
  delete: <T>(path: string, options?: RequestOptions) => request<T>("DELETE", path, options),
  /** The resolved base URL, exposed for debugging/tests. */
  baseURL,
};

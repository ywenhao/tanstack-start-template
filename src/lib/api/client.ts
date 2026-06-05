import type {
  ApiErrorBody,
  ApiResponse,
  DataRequestOptions,
  EnvelopeRequestOptions,
  HttpMethod,
  QueryParams,
  RequestOptions,
} from "#/api";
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

function isApiResponse(body: unknown): body is ApiResponse<unknown> {
  return (
    body !== null &&
    typeof body === "object" &&
    "code" in body &&
    "message" in body &&
    "data" in body &&
    typeof (body as { code?: unknown }).code === "number" &&
    typeof (body as { message?: unknown }).message === "string"
  );
}

function toApiResponse<TData>(body: unknown): ApiResponse<TData> {
  if (isApiResponse(body)) return body as ApiResponse<TData>;
  return {
    code: 0,
    message: "success",
    data: body as TData,
  };
}

async function request<TData>(
  method: HttpMethod,
  path: string,
  options: RequestOptions = {},
): Promise<TData | ApiResponse<TData>> {
  const {
    params,
    json,
    body,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    responseMode = "data",
    successCode = 0,
    headers,
    signal,
    ...rest
  } = options;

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

  // Business-level failure: HTTP 2xx but the envelope reports a non-success
  // code. Only enforced when the body is an actual `{ code, message, data }`
  // envelope — plain payloads are synthesized as success and never throw here.
  if (isApiResponse(parsed) && parsed.code !== successCode) {
    throw new ApiError({
      message: parsed.message || `Request failed with code ${parsed.code}`,
      status: response.status,
      url,
      code: parsed.code,
      body: parsed as ApiErrorBody,
    });
  }

  const apiResponse = toApiResponse<TData>(parsed);
  return responseMode === "envelope" ? apiResponse : apiResponse.data;
}

/**
 * Unified API client. All calls share the same `baseURL`, JSON handling,
 * timeout, and error translation (every failure is an {@link ApiError}).
 */
type ApiMethod = {
  <TData = unknown>(path: string, options: EnvelopeRequestOptions): Promise<ApiResponse<TData>>;
  <TData = unknown>(path: string, options?: DataRequestOptions): Promise<TData>;
};

function createApiMethod(method: HttpMethod): ApiMethod {
  return (<TData = unknown>(path: string, options?: RequestOptions) =>
    request<TData>(method, path, options)) as ApiMethod;
}

export const api = {
  get: createApiMethod("GET"),
  post: createApiMethod("POST"),
  put: createApiMethod("PUT"),
  patch: createApiMethod("PATCH"),
  delete: createApiMethod("DELETE"),
  /** The resolved base URL, exposed for debugging/tests. */
  baseURL,
};

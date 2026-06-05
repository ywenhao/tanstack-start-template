import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { ApiError, api } from "@/lib/api";

type FetchMock = ReturnType<typeof vi.fn>;

function mockFetch(
  impl: (url: string, init: RequestInit) => Response | Promise<Response>,
): FetchMock {
  const fn = vi.fn(impl);
  vi.stubGlobal("fetch", fn);
  return fn as unknown as FetchMock;
}

function jsonResponse(body: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "content-type": "application/json" },
    ...init,
  });
}

describe("api client", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("prefixes the base URL and parses JSON", async () => {
    const fetchMock = mockFetch(() =>
      jsonResponse({ code: 0, message: "ok", data: { id: 1, name: "Ada" } }),
    );

    const data = await api.get<{ id: number; name: string }>("/users/1");

    expect(data).toEqual({ id: 1, name: "Ada" });
    const calledUrl = fetchMock.mock.calls[0]?.[0] as string;
    expect(calledUrl).toBe(`${api.baseURL}/users/1`);
  });

  it("returns the full envelope when requested", async () => {
    mockFetch(() => jsonResponse({ code: 0, message: "ok", data: { id: 1, name: "Ada" } }));

    const response = await api.get<{ id: number; name: string }>("/users/1", {
      responseMode: "envelope",
    });

    expect(response).toEqual({ code: 0, message: "ok", data: { id: 1, name: "Ada" } });
  });

  it("treats bare JSON as data by default", async () => {
    mockFetch(() => jsonResponse({ id: 1, name: "Ada" }));

    const data = await api.get<{ id: number; name: string }>("/users/1");

    expect(data).toEqual({ id: 1, name: "Ada" });
  });

  it("serializes query params, skipping null/undefined and expanding arrays", async () => {
    const fetchMock = mockFetch(() => jsonResponse([]));

    await api.get("/search", {
      params: { q: "vue", page: 2, draft: undefined, tag: ["a", "b"], empty: null },
    });

    const calledUrl = new URL(fetchMock.mock.calls[0]?.[0] as string);
    expect(calledUrl.searchParams.get("q")).toBe("vue");
    expect(calledUrl.searchParams.get("page")).toBe("2");
    expect(calledUrl.searchParams.getAll("tag")).toEqual(["a", "b"]);
    expect(calledUrl.searchParams.has("draft")).toBe(false);
    expect(calledUrl.searchParams.has("empty")).toBe(false);
  });

  it("sends a JSON body with the right headers", async () => {
    const fetchMock = mockFetch(() => jsonResponse({ ok: true }, { status: 201 }));

    await api.post("/users", { json: { name: "Grace" } });

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(init.method).toBe("POST");
    expect(init.body).toBe(JSON.stringify({ name: "Grace" }));
    expect(new Headers(init.headers).get("content-type")).toBe("application/json");
  });

  it("throws ApiError with status and parsed body on 4xx", async () => {
    mockFetch(() => jsonResponse({ message: "Not found", code: "NOT_FOUND" }, { status: 404 }));

    const err = await api.get("/missing").catch((e: unknown) => e);

    expect(err).toBeInstanceOf(ApiError);
    const apiErr = err as ApiError;
    expect(apiErr.status).toBe(404);
    expect(apiErr.isClientError).toBe(true);
    expect(apiErr.message).toBe("Not found");
    expect(apiErr.body).toMatchObject({ code: "NOT_FOUND" });
  });

  it("wraps network failures in ApiError with status 0", async () => {
    mockFetch(() => {
      throw new TypeError("Failed to fetch");
    });

    const err = await api.get("/boom").catch((e: unknown) => e);

    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(0);
  });

  it("returns undefined data for 204 No Content", async () => {
    mockFetch(() => new Response(null, { status: 204 }));

    const data = await api.delete("/users/1");

    expect(data).toBeUndefined();
  });
});

import { describe, expect, it } from "vite-plus/test";
import { appRouter, handleTrpcRequest, trpcUrl } from "@/lib/trpc";
import { absoluteUrl } from "@/lib/site";

describe("trpc wrapper", () => {
  it("exposes a typed app router", async () => {
    const request = new Request("https://example.test/api/trpc/health");
    const caller = appRouter.createCaller({
      request,
      headers: request.headers,
    });

    await expect(caller.health()).resolves.toEqual({
      ok: true,
      service: "trpc",
    });
  });

  it("resolves the trpc endpoint from the site origin", () => {
    expect(trpcUrl).toBe(absoluteUrl("/api/trpc"));
  });

  it("handles fetch requests through the tRPC adapter", async () => {
    const response = await handleTrpcRequest(new Request(`${trpcUrl}/health`));
    const body = (await response.json()) as { result?: { data?: unknown } };

    expect(response.status).toBe(200);
    expect(body.result?.data).toEqual({
      ok: true,
      service: "trpc",
    });
  });
});

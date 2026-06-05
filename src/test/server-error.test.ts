import { describe, expect, it } from "vite-plus/test";
import { ServerError, serverError } from "@/lib/server";

describe("ServerError", () => {
  it("defaults to status 500", () => {
    const err = new ServerError("boom");
    expect(err.status).toBe(500);
    expect(err.isClientError).toBe(false);
    expect(err.name).toBe("ServerError");
  });

  it("carries status and code", () => {
    const err = new ServerError("nope", { status: 403, code: "FORBIDDEN" });
    expect(err.status).toBe(403);
    expect(err.code).toBe("FORBIDDEN");
    expect(err.isClientError).toBe(true);
  });

  it("preserves the cause", () => {
    const cause = new Error("root");
    const err = new ServerError("wrapped", { cause });
    expect(err.cause).toBe(cause);
  });

  it("provides convenience constructors with correct statuses", () => {
    expect(serverError.badRequest().status).toBe(400);
    expect(serverError.unauthorized().status).toBe(401);
    expect(serverError.forbidden().status).toBe(403);
    expect(serverError.notFound().status).toBe(404);
    expect(serverError.notFound("gone", "GONE").code).toBe("GONE");
  });
});

import { createMiddleware } from "@tanstack/react-start";
import { ServerError } from "./error";

/**
 * Base middleware for all server functions. Centralizes error handling: any
 * non-`ServerError` thrown by a handler is normalized into a generic 500
 * `ServerError` so internal details (stack traces, DB messages) never leak to
 * the client. `ServerError`s are re-thrown untouched.
 *
 * Chain it onto a server fn with `.middleware([baseMiddleware])`.
 */
export const baseMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next, method }) => {
    try {
      return await next();
    } catch (error) {
      if (error instanceof ServerError) throw error;
      // Log the real error server-side; return a safe, generic message.
      console.error(`[server-fn] unhandled error (${method})`, error);
      throw new ServerError("Internal server error", { status: 500, cause: error });
    }
  },
);

/**
 * Auth middleware. Resolves the current user and injects it into `context`, so
 * downstream handlers read `ctx.context.user` with full typing. Throws 401 when
 * unauthenticated.
 *
 * Replace `resolveUser()` with your real session/token lookup — it runs only on
 * the server, so it can read cookies, secrets, or Cloudflare bindings.
 */
async function resolveUser(): Promise<{ id: string } | null> {
  // TODO: read the session/cookie/token here. Returns null until implemented.
  return null;
}

export const authMiddleware = createMiddleware({ type: "function" })
  .middleware([baseMiddleware])
  .server(async ({ next }) => {
    const user = await resolveUser();
    if (!user) {
      throw new ServerError("Unauthorized", { status: 401, code: "UNAUTHORIZED" });
    }
    return next({ context: { user } });
  });

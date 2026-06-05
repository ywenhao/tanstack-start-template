import { initTRPC } from "@trpc/server";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create();

export const createTrpcRouter = t.router;
export const publicProcedure = t.procedure;

export const appRouter = createTrpcRouter({
  health: publicProcedure.query(() => ({
    ok: true,
    service: "trpc",
  })),
});

export type AppRouter = typeof appRouter;

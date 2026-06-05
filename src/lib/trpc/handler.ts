import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { createTrpcContext } from "./context";
import { appRouter } from "./router";

export const trpcEndpoint = "/api/trpc";

export function handleTrpcRequest(request: Request) {
  return fetchRequestHandler({
    endpoint: trpcEndpoint,
    req: request,
    router: appRouter,
    createContext: createTrpcContext,
  });
}

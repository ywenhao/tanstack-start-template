import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

export interface TrpcContext {
  request: Request;
  headers: Headers;
}

export function createTrpcContext({ req }: FetchCreateContextFnOptions): TrpcContext {
  return {
    request: req,
    headers: req.headers,
  };
}

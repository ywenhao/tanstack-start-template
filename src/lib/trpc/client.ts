import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCReact } from "@trpc/react-query";
import { absoluteUrl } from "@/lib/site";
import { trpcEndpoint } from "./handler";
import type { AppRouter } from "./router";

const trpcUrl = absoluteUrl(trpcEndpoint);

export const trpc = createTRPCReact<AppRouter>();

export function createTrpcClient() {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: trpcUrl,
      }),
    ],
  });
}

export const trpcClient = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({
      url: trpcUrl,
    }),
  ],
});

export { trpcUrl };

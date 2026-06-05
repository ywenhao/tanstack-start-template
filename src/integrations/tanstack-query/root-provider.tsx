import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api";
import { createTrpcClient } from "@/lib/trpc";

export function getContext() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        // Don't retry on 4xx client errors — they won't succeed on retry.
        // Retry other failures (network, 5xx) up to twice.
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.isClientError) return false;
          return failureCount < 2;
        },
        staleTime: 60_000,
      },
    },
  });

  return {
    queryClient,
    trpcClient: createTrpcClient(),
  };
}
export default function TanstackQueryProvider() {}

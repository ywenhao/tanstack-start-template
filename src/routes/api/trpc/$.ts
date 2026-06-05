import { createFileRoute } from "@tanstack/react-router";
import { handleTrpcRequest } from "@/lib/trpc";

// Splat route: catches every path under /api/trpc (e.g. /api/trpc/health) and
// forwards the raw Request to the tRPC fetch adapter for both GET and POST.
export const Route = createFileRoute("/api/trpc/$")({
  server: {
    handlers: {
      GET: ({ request }) => handleTrpcRequest(request),
      POST: ({ request }) => handleTrpcRequest(request),
    },
  },
});

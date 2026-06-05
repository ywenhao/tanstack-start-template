import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { baseMiddleware, serverError } from "@/lib/server";

/**
 * Example "一把梭" server functions. These run only on the server (the client
 * calls them as typed RPCs), so they can safely read databases, secrets, or
 * Cloudflare bindings. Use them in route loaders or TanStack Query `queryFn`s.
 */

interface User {
  id: string;
  name: string;
}

// Stand-in data source. Replace with a real DB / binding lookup.
const users: Record<string, User> = {
  "1": { id: "1", name: "Ada Lovelace" },
  "2": { id: "2", name: "Grace Hopper" },
};

/** Public read — validated input, unified error handling via baseMiddleware. */
export const getUser = createServerFn({ method: "GET" })
  .middleware([baseMiddleware])
  .inputValidator((id: string) => {
    if (!id) throw serverError.badRequest("User id is required");
    return id;
  })
  .handler(async ({ data: id }): Promise<User> => {
    const user = users[id];
    if (!user) throw serverError.notFound(`User ${id} not found`);
    return user;
  });

/** Public list. */
export const listUsers = createServerFn({ method: "GET" })
  .middleware([baseMiddleware])
  .handler(async (): Promise<User[]> => Object.values(users));

/**
 * TanStack Query options composing the server functions. Use in route loaders
 * (`queryClient.ensureQueryData`) and components (`useSuspenseQuery`).
 */
export const usersQuery = () => queryOptions({ queryKey: ["users"], queryFn: () => listUsers() });

export const userQuery = (id: string) =>
  queryOptions({ queryKey: ["users", id], queryFn: () => getUser({ data: id }) });

import { useSuspenseQuery } from "@tanstack/react-query";
import { usersQuery } from "@/lib/server/users";

export function Users() {
  const { data: users } = useSuspenseQuery(usersQuery());

  return (
    <div>
      <h1 className="text-4xl font-bold">Users</h1>
      <p className="mt-4 text-lg">
        Loaded via a TanStack Start server function (`@/lib/server/users`) through the route loader.
      </p>
      <ul className="mt-6 list-disc space-y-1 pl-6">
        {users.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
}

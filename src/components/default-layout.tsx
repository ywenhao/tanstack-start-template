import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { siteConfig } from "@/lib/site";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/users", label: "Users" },
] as const;

/**
 * App-wide chrome: header with navigation, the page content, and a footer.
 * Rendered around every route from the root shell, so individual pages only
 * render their own content.
 */
export function DefaultLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-gray-200 dark:border-gray-800">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-lg font-bold">
            {siteConfig.name}
          </Link>
          <ul className="flex items-center gap-6">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                  activeProps={{
                    className: "font-semibold text-gray-900 dark:text-gray-100",
                  }}
                  activeOptions={{ exact: link.to === "/" }}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">{children}</main>

      <footer className="border-t border-gray-200 dark:border-gray-800">
        <div className="mx-auto max-w-5xl px-6 py-4 text-sm text-gray-500">
          &copy; {siteConfig.name}
        </div>
      </footer>
    </div>
  );
}

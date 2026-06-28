"use client";

import { usePathname } from "next/navigation";

/**
 * Renders children only when the current path does NOT start with /admin.
 * Used to suppress the public-facing nav bar and footer on staff-only admin pages.
 */
export function ConditionalNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  if (isAdmin) return null;
  return <>{children}</>;
}

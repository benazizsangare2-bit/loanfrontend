import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

interface ActionResponse {
  success: boolean;
  status?: number;
  message?: string;
}

export function redirectIfUnauthorized(
  res: ActionResponse,
  router: AppRouterInstance,
  options?: { admin?: boolean },
): boolean {
  if (res.status === 401) {
    router.replace(options?.admin ? "/admin/login?expired=true" : "/login?expired=true");
    return true;
  }
  return false;
}

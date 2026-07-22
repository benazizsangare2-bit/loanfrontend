import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

interface ActionResponse {
  success: boolean;
  status?: number;
  message?: string;
}

export function redirectIfUnauthorized(
  res: ActionResponse,
  router: AppRouterInstance,
  options?: { admin?: boolean; callbackUrl?: string },
): boolean {
  if (res.status === 401) {
    const callbackParam = options?.callbackUrl ? `&callbackUrl=${encodeURIComponent(options.callbackUrl)}` : "";
    router.replace(options?.admin ? `/admin/login?expired=true${callbackParam}` : `/login?expired=true${callbackParam}`);
    return true;
  }
  return false;
}

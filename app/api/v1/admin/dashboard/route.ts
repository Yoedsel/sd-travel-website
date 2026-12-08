import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { getDashboardStats } from "@/services/admin.service";

export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  return ok(await getDashboardStats());
});

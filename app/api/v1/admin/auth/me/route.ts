import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";

export const GET = withErrorHandling(async (request: Request) => ok(await requireAdmin(request)));

import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { pageCreateSchema } from "@/lib/validations/content.schema";
import { adminCreatePage, adminListPages } from "@/services/content.service";

export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  return ok(await adminListPages());
});

export const POST = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const input = pageCreateSchema.parse(await request.json());
  return ok(await adminCreatePage(input), { status: 201 });
});

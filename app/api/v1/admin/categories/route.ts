import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { categoryCreateSchema } from "@/lib/validations/content.schema";
import { adminCreateCategory, adminListCategories } from "@/services/content.service";

export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  return ok(await adminListCategories());
});

export const POST = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const input = categoryCreateSchema.parse(await request.json());
  return ok(await adminCreateCategory(input), { status: 201 });
});

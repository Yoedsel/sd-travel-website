import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { parsePatch } from "@/lib/validations/common.schema";
import { categoryUpdateSchema } from "@/lib/validations/content.schema";
import { adminDeleteCategory, adminUpdateCategory } from "@/services/content.service";

type Ctx = RouteContext<"/api/v1/admin/categories/[id]">;

export const PATCH = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  const input = parsePatch(categoryUpdateSchema, await request.json());
  return ok(await adminUpdateCategory((await ctx.params).id, input));
});

export const DELETE = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  await adminDeleteCategory((await ctx.params).id);
  return ok({ deleted: true });
});

import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { parsePatch } from "@/lib/validations/common.schema";
import { pageUpdateSchema } from "@/lib/validations/content.schema";
import { adminDeletePage, adminUpdatePage } from "@/services/content.service";

type Ctx = RouteContext<"/api/v1/admin/pages/[id]">;

export const PATCH = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  const input = parsePatch(pageUpdateSchema, await request.json());
  return ok(await adminUpdatePage((await ctx.params).id, input));
});

export const DELETE = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  await adminDeletePage((await ctx.params).id);
  return ok({ deleted: true });
});

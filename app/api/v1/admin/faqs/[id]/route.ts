import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { parsePatch } from "@/lib/validations/common.schema";
import { faqUpdateSchema } from "@/lib/validations/content.schema";
import { adminDeleteFaq, adminUpdateFaq } from "@/services/content.service";

type Ctx = RouteContext<"/api/v1/admin/faqs/[id]">;

export const PATCH = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  const input = parsePatch(faqUpdateSchema, await request.json());
  return ok(await adminUpdateFaq((await ctx.params).id, input));
});

export const DELETE = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  await adminDeleteFaq((await ctx.params).id);
  return ok({ deleted: true });
});

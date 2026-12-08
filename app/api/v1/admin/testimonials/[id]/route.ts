import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { parsePatch } from "@/lib/validations/common.schema";
import { testimonialUpdateSchema } from "@/lib/validations/content.schema";
import { adminDeleteTestimonial, adminUpdateTestimonial } from "@/services/content.service";

type Ctx = RouteContext<"/api/v1/admin/testimonials/[id]">;

export const PATCH = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  const input = parsePatch(testimonialUpdateSchema, await request.json());
  return ok(await adminUpdateTestimonial((await ctx.params).id, input));
});

export const DELETE = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  await adminDeleteTestimonial((await ctx.params).id);
  return ok({ deleted: true });
});

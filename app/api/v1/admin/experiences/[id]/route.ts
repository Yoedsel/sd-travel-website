import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { parsePatch } from "@/lib/validations/common.schema";
import { experienceUpdateSchema } from "@/lib/validations/content.schema";
import { adminDeleteExperience, adminGetExperience, adminUpdateExperience } from "@/services/experience.service";

type Ctx = RouteContext<"/api/v1/admin/experiences/[id]">;

export const GET = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  return ok(await adminGetExperience((await ctx.params).id));
});

export const PATCH = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  const input = parsePatch(experienceUpdateSchema, await request.json());
  return ok(await adminUpdateExperience((await ctx.params).id, input));
});

export const DELETE = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  await adminDeleteExperience((await ctx.params).id);
  return ok({ deleted: true });
});

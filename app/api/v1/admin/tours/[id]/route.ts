import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { parsePatch } from "@/lib/validations/common.schema";
import { tourUpdateSchema } from "@/lib/validations/tour.schema";
import { adminDeleteTour, adminGetTour, adminUpdateTour } from "@/services/tour.service";

type Ctx = RouteContext<"/api/v1/admin/tours/[id]">;

export const GET = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  return ok(await adminGetTour((await ctx.params).id));
});

export const PATCH = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  const input = parsePatch(tourUpdateSchema, await request.json());
  return ok(await adminUpdateTour((await ctx.params).id, input));
});

export const DELETE = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  await adminDeleteTour((await ctx.params).id);
  return ok({ deleted: true });
});

import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { parsePatch } from "@/lib/validations/common.schema";
import { destinationUpdateSchema } from "@/lib/validations/content.schema";
import { adminDeleteDestination, adminGetDestination, adminUpdateDestination } from "@/services/destination.service";

type Ctx = RouteContext<"/api/v1/admin/destinations/[id]">;

export const GET = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  return ok(await adminGetDestination((await ctx.params).id));
});

export const PATCH = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  const input = parsePatch(destinationUpdateSchema, await request.json());
  return ok(await adminUpdateDestination((await ctx.params).id, input));
});

export const DELETE = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  await adminDeleteDestination((await ctx.params).id);
  return ok({ deleted: true });
});

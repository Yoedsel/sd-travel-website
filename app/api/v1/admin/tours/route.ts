import { ok, paginationMeta, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { parseSearchParams } from "@/lib/validations/common.schema";
import { tourCreateSchema, tourListQuerySchema } from "@/lib/validations/tour.schema";
import { adminCreateTour, adminListTours } from "@/services/tour.service";

export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const query = parseSearchParams(tourListQuerySchema, request.url);
  const { items, total } = await adminListTours(query);
  return ok(items, { meta: paginationMeta(query.page, query.pageSize, total) });
});

export const POST = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const input = tourCreateSchema.parse(await request.json());
  return ok(await adminCreateTour(input), { status: 201 });
});

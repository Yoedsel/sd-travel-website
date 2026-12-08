import { ok, paginationMeta, withErrorHandling } from "@/lib/api-response";
import { parseSearchParams } from "@/lib/validations/common.schema";
import { tourListQuerySchema } from "@/lib/validations/tour.schema";
import { getPublishedTours } from "@/services/tour.service";

/** GET /api/v1/tours?category=&destination=&page=&pageSize= — published tours only. */
export const GET = withErrorHandling(async (request: Request) => {
  const query = parseSearchParams(tourListQuerySchema, request.url);
  const all = await getPublishedTours({ categorySlug: query.category, destinationSlug: query.destination });
  const start = (query.page - 1) * query.pageSize;
  return ok(all.slice(start, start + query.pageSize), {
    meta: paginationMeta(query.page, query.pageSize, all.length),
  });
});

import { notFound, ok, withErrorHandling } from "@/lib/api-response";
import { getTourBySlug } from "@/services/tour.service";

export const GET = withErrorHandling(async (_request: Request, ctx: RouteContext<"/api/v1/tours/[slug]">) => {
  const { slug } = await ctx.params;
  const tour = await getTourBySlug(slug);
  if (!tour) throw notFound("Tour");
  return ok(tour);
});

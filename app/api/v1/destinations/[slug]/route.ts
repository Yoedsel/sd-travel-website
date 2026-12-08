import { notFound, ok, withErrorHandling } from "@/lib/api-response";
import { getDestinationBySlug } from "@/services/destination.service";
import { getPublishedTours } from "@/services/tour.service";

export const GET = withErrorHandling(async (_request: Request, ctx: RouteContext<"/api/v1/destinations/[slug]">) => {
  const { slug } = await ctx.params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) throw notFound("Destination");
  const tours = await getPublishedTours({ destinationSlug: slug });
  return ok({ ...destination, tours });
});

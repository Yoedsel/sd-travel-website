import { ok, withErrorHandling } from "@/lib/api-response";
import { getPublishedTestimonials } from "@/services/content.service";

/** GET /api/v1/testimonials?featured=true */
export const GET = withErrorHandling(async (request: Request) => {
  const featured = new URL(request.url).searchParams.get("featured") === "true";
  return ok(await getPublishedTestimonials(featured));
});

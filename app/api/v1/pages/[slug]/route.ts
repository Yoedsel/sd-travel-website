import { notFound, ok, withErrorHandling } from "@/lib/api-response";
import { getPublishedPage } from "@/services/content.service";

export const GET = withErrorHandling(async (_request: Request, ctx: RouteContext<"/api/v1/pages/[slug]">) => {
  const { slug } = await ctx.params;
  const page = await getPublishedPage(slug);
  if (!page) throw notFound("Page");
  return ok(page);
});

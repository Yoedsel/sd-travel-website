import { notFound, ok, withErrorHandling } from "@/lib/api-response";
import { getExperienceBySlug } from "@/services/experience.service";

export const GET = withErrorHandling(async (_request: Request, ctx: RouteContext<"/api/v1/experiences/[slug]">) => {
  const { slug } = await ctx.params;
  const experience = await getExperienceBySlug(slug);
  if (!experience) throw notFound("Experience");
  return ok(experience);
});

import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Small option lists for CMS selects (categories, destinations, experiences, tours). */
export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const [categories, destinations, experiences, tours] = await prisma.$transaction([
    prisma.tourCategory.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.destination.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, status: true } }),
    prisma.experience.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, status: true } }),
    prisma.tour.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true, slug: true } }),
  ]);
  return ok({ categories, destinations, experiences, tours });
});

import { ok, paginationMeta, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { contentStatusSchema, paginationSchema, parseSearchParams } from "@/lib/validations/common.schema";
import { experienceCreateSchema } from "@/lib/validations/content.schema";
import { adminCreateExperience, adminListExperiences } from "@/services/experience.service";

const querySchema = paginationSchema.extend({ status: contentStatusSchema.optional() });

export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const query = parseSearchParams(querySchema, request.url);
  const { items, total } = await adminListExperiences(query);
  return ok(items, { meta: paginationMeta(query.page, query.pageSize, total) });
});

export const POST = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const input = experienceCreateSchema.parse(await request.json());
  return ok(await adminCreateExperience(input), { status: 201 });
});

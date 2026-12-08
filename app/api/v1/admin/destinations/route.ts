import { ok, paginationMeta, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { contentStatusSchema, paginationSchema, parseSearchParams } from "@/lib/validations/common.schema";
import { destinationCreateSchema } from "@/lib/validations/content.schema";
import { adminCreateDestination, adminListDestinations } from "@/services/destination.service";

const querySchema = paginationSchema.extend({ status: contentStatusSchema.optional() });

export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const query = parseSearchParams(querySchema, request.url);
  const { items, total } = await adminListDestinations(query);
  return ok(items, { meta: paginationMeta(query.page, query.pageSize, total) });
});

export const POST = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const input = destinationCreateSchema.parse(await request.json());
  return ok(await adminCreateDestination(input), { status: 201 });
});

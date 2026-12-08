import { ok, paginationMeta, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { parseSearchParams } from "@/lib/validations/common.schema";
import { enquiryListQuerySchema } from "@/lib/validations/enquiry.schema";
import { adminListEnquiries } from "@/services/enquiry.service";

export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const query = parseSearchParams(enquiryListQuerySchema, request.url);
  const { items, total } = await adminListEnquiries(query);
  return ok(items, { meta: paginationMeta(query.page, query.pageSize, total) });
});

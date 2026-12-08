import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { enquiryUpdateSchema } from "@/lib/validations/enquiry.schema";
import { adminGetEnquiry, adminUpdateEnquiryStatus } from "@/services/enquiry.service";

type Ctx = RouteContext<"/api/v1/admin/enquiries/[id]">;

export const GET = withErrorHandling(async (request: Request, ctx: Ctx) => {
  await requireAdmin(request);
  return ok(await adminGetEnquiry((await ctx.params).id));
});

/** PATCH { status } — records the change in enquiry_status_history. */
export const PATCH = withErrorHandling(async (request: Request, ctx: Ctx) => {
  const admin = await requireAdmin(request);
  const { status } = enquiryUpdateSchema.parse(await request.json());
  return ok(await adminUpdateEnquiryStatus((await ctx.params).id, status, admin.id));
});

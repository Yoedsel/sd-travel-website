import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { enquiryNoteSchema } from "@/lib/validations/enquiry.schema";
import { adminAddEnquiryNote } from "@/services/enquiry.service";

export const POST = withErrorHandling(async (request: Request, ctx: RouteContext<"/api/v1/admin/enquiries/[id]/notes">) => {
  const admin = await requireAdmin(request);
  const { note } = enquiryNoteSchema.parse(await request.json());
  return ok(await adminAddEnquiryNote((await ctx.params).id, note, admin.id), { status: 201 });
});

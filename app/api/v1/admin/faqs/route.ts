import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { faqCreateSchema } from "@/lib/validations/content.schema";
import { adminCreateFaq, adminListFaqs } from "@/services/content.service";

export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  return ok(await adminListFaqs());
});

export const POST = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const input = faqCreateSchema.parse(await request.json());
  return ok(await adminCreateFaq(input), { status: 201 });
});

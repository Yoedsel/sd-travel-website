import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { testimonialCreateSchema } from "@/lib/validations/content.schema";
import { adminCreateTestimonial, adminListTestimonials } from "@/services/content.service";

export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  return ok(await adminListTestimonials());
});

export const POST = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const input = testimonialCreateSchema.parse(await request.json());
  return ok(await adminCreateTestimonial(input), { status: 201 });
});

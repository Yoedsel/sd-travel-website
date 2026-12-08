import { fail, ok, withErrorHandling } from "@/lib/api-response";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { enquiryCreateSchema } from "@/lib/validations/enquiry.schema";
import { createEnquiry } from "@/services/enquiry.service";

const LIMIT = 5; // submissions
const WINDOW_MS = 15 * 60 * 1000; // per 15 minutes per IP

/** POST /api/v1/enquiries — public enquiry form submission. */
export const POST = withErrorHandling(async (request: Request) => {
  const ip = clientIp(request);
  const limit = rateLimit(`enquiry:${ip}`, LIMIT, WINDOW_MS);
  if (!limit.allowed) {
    const res = fail(429, "RATE_LIMITED", "Too many enquiries. Please try again later or contact us on WhatsApp.");
    res.headers.set("Retry-After", String(limit.retryAfterSeconds));
    return res;
  }

  const input = enquiryCreateSchema.parse(await request.json());

  // Honeypot filled → pretend success so bots learn nothing.
  if (input.website) return ok({ referenceNumber: "SDT-RECEIVED" }, { status: 201 });

  const result = await createEnquiry(input, { ipAddress: ip });
  return ok(result, { status: 201 });
});

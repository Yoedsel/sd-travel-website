import { fail, ok, withErrorHandling } from "@/lib/api-response";
import { assertSameOrigin, createSession } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations/content.schema";
import { authenticateAdmin } from "@/services/admin.service";

export const POST = withErrorHandling(async (request: Request) => {
  assertSameOrigin(request);
  const limit = rateLimit(`login:${clientIp(request)}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) return fail(429, "RATE_LIMITED", "Too many login attempts. Try again in a few minutes.");

  const { email, password } = loginSchema.parse(await request.json());
  const admin = await authenticateAdmin(email, password);
  if (!admin) return fail(401, "INVALID_CREDENTIALS", "Email or password is incorrect");

  await createSession({ sub: admin.id, email: admin.email, name: admin.name });
  return ok(admin);
});

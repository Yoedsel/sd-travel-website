import { ok, withErrorHandling } from "@/lib/api-response";
import { assertSameOrigin, destroySession } from "@/lib/auth";

export const POST = withErrorHandling(async (request: Request) => {
  assertSameOrigin(request);
  await destroySession();
  return ok({ loggedOut: true });
});

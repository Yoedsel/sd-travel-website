"use client";

import type { ApiResponse, PaginationMeta } from "@/types/api";

export class ApiClientError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
    public fieldErrors: Record<string, string[] | undefined> = {},
  ) {
    super(message);
  }
}

/**
 * Typed fetch wrapper for the CMS → /api/v1/admin/*.
 * Unwraps { success, data } and turns errors into ApiClientError.
 * A 401 sends the user back to the login screen.
 */
export async function adminApi<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<{ data: T; meta?: PaginationMeta }> {
  const { json, ...rest } = init ?? {};
  const res = await fetch(`/api/v1/admin${path}`, {
    ...rest,
    headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...rest.headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
    cache: "no-store",
  });

  let body: ApiResponse<T>;
  try {
    body = (await res.json()) as ApiResponse<T>;
  } catch {
    throw new ApiClientError("Unexpected server response", res.status, "BAD_RESPONSE");
  }

  if (!body.success) {
    if (res.status === 401 && typeof window !== "undefined") {
      // Hard navigation on purpose: this helper runs outside React, and a full reload clears CMS state.
      window.location.replace(`/admin/login?next=${encodeURIComponent(window.location.pathname)}`);
    }
    throw new ApiClientError(
      body.error.message,
      res.status,
      body.error.code,
      (body.error.details as Record<string, string[]>) ?? {},
    );
  }
  return { data: body.data, meta: body.meta };
}

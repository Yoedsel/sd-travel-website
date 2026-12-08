import "server-only";
import { unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { Prisma } from "@/lib/generated/prisma/client";
import type { ApiError, ApiSuccess, PaginationMeta } from "@/types/api";

/**
 * Every endpoint responds with one of two shapes:
 *   { success: true,  data, meta? }
 *   { success: false, error: { code, message, details? } }
 */
export function ok<T>(data: T, init?: { status?: number; meta?: PaginationMeta }) {
  const body: ApiSuccess<T> = { success: true, data, ...(init?.meta ? { meta: init.meta } : {}) };
  return NextResponse.json(body, { status: init?.status ?? 200 });
}

export function fail(status: number, code: string, message: string, details?: unknown) {
  const body: ApiError = { success: false, error: { code, message, ...(details ? { details } : {}) } };
  return NextResponse.json(body, { status });
}

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export const notFound = (what = "Resource") => new HttpError(404, "NOT_FOUND", `${what} not found`);

/** Converts any thrown error into a consistent JSON error response. */
export function handleError(error: unknown) {
  // Let Next.js internal control-flow errors (prerender bail-outs, redirect, notFound) propagate.
  unstable_rethrow(error);

  if (error instanceof HttpError) return fail(error.status, error.code, error.message);

  if (error instanceof ZodError) {
    return fail(422, "VALIDATION_ERROR", "Some fields are invalid", z.flattenError(error).fieldErrors);
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return fail(409, "CONFLICT", "A record with this value already exists (check the slug).");
    if (error.code === "P2025") return fail(404, "NOT_FOUND", "Record not found");
    if (error.code === "P2003") return fail(409, "CONSTRAINT", "This record is linked to other data.");
  }

  if (error instanceof SyntaxError) return fail(400, "BAD_REQUEST", "Request body must be valid JSON");

  console.error("[api] unhandled error", error);
  return fail(500, "INTERNAL_ERROR", "Something went wrong. Please try again.");
}

/** Wraps a route handler so thrown errors become JSON responses. */
export function withErrorHandling<A extends unknown[]>(handler: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      return handleError(error);
    }
  };
}

export function paginationMeta(page: number, pageSize: number, total: number): PaginationMeta {
  return { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

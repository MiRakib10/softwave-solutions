import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { ZodError } from "zod";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "BOT_CHECK_FAILED"
  | "UNKNOWN_SERVICE"
  | "INVALID_PAYLOAD"
  | "UNAUTHENTICATED"
  | "INVALID_SIGNATURE"
  | "FORBIDDEN"
  | "CSRF_ORIGIN_MISMATCH"
  | "NOT_FOUND"
  | "SLUG_TAKEN"
  | "LAST_OWNER"
  | "EMAIL_EXISTS"
  | "VERSION_CONFLICT"
  | "TOO_LARGE"
  | "UNSUPPORTED_TYPE"
  | "BUSINESS_RULE"
  | "RATE_LIMITED"
  | "TOO_MANY_OPEN_LEADS"
  | "INTERNAL_ERROR"
  | "SERVICE_UNAVAILABLE";

export interface ErrorDetail {
  path: string;
  message: string;
}

export function createRequestId(): string {
  return "req_" + randomBytes(6).toString("hex");
}

export function apiError(
  status: number,
  code: ErrorCode,
  message: string,
  options?: { details?: ErrorDetail[]; headers?: Record<string, string>; requestId?: string }
): NextResponse {
  const requestId = options?.requestId ?? createRequestId();
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(options?.details?.length ? { details: options.details } : {}),
        requestId,
      },
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(options?.headers ?? {}),
      },
    }
  );
}

export function zodToApiError(err: ZodError, requestId?: string): NextResponse {
  const details: ErrorDetail[] = err.issues.map((issue) => ({
    path: issue.path.join(".") || "body",
    message: issue.message,
  }));
  return apiError(400, "VALIDATION_ERROR", "Request validation failed.", { details, requestId });
}

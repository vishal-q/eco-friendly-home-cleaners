import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { AppError, ErrorCode } from "@/lib/http/errors";
import { fail } from "@/lib/http/responses";
import { logger } from "@/lib/logging/logger";

export type RouteContext = { requestId: string };

type Handler<T> = (
  request: NextRequest,
  context: RouteContext & T,
) => Promise<Response>;

function requestId() {
  return crypto.randomUUID();
}

/**
 * One wrapper for every route handler. It adds a request id, converts known
 * errors to the standard envelope, logs unknown errors without leaking details,
 * and never returns a stack trace to the client.
 */
export function withErrorHandling<T>(
  handler: Handler<T>,
): (request: NextRequest, context: T) => Promise<Response> {
  return async (request, context) => {
    const id = requestId();
    const started = Date.now();
    try {
      const response = await handler(request, { ...context, requestId: id });
      logger.info("request", {
        requestId: id,
        method: request.method,
        path: new URL(request.url).pathname,
        status: response.status,
        durationMs: Date.now() - started,
      });
      response.headers.set("x-request-id", id);
      return response;
    } catch (error) {
      if (error instanceof AppError) {
        logger.warn("request_failed", {
          requestId: id,
          code: error.code,
          status: error.status,
          path: new URL(request.url).pathname,
        });
        const response = fail(error.status, error.code, error.message, {
          fields: error.fields,
          requestId: id,
        });
        response.headers.set("x-request-id", id);
        return response;
      }

      if (error instanceof ZodError) {
        const fields: Record<string, string> = {};
        for (const issue of error.issues) {
          const key = issue.path.join(".") || "form";
          fields[key] ??= issue.message;
        }
        const response = fail(
          400,
          ErrorCode.VALIDATION_FAILED,
          "Check the highlighted fields.",
          { fields, requestId: id },
        );
        response.headers.set("x-request-id", id);
        return response;
      }

      logger.error("unhandled_error", {
        requestId: id,
        path: new URL(request.url).pathname,
        message: error instanceof Error ? error.message : "unknown",
      });
      const response = fail(
        500,
        ErrorCode.INTERNAL_ERROR,
        "Something went wrong. Try again.",
        { requestId: id },
      );
      response.headers.set("x-request-id", id);
      return response;
    }
  };
}

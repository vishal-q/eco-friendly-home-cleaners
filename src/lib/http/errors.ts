/** Stable error codes used by every API response. */
export const ErrorCode = {
  VALIDATION_FAILED: "VALIDATION_FAILED",
  UNAUTHENTICATED: "UNAUTHENTICATED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  RATE_LIMITED: "RATE_LIMITED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  PROVIDER_UNAVAILABLE: "PROVIDER_UNAVAILABLE",
} as const;

export type ErrorCodeValue = (typeof ErrorCode)[keyof typeof ErrorCode];

export class AppError extends Error {
  readonly code: ErrorCodeValue;
  readonly status: number;
  readonly fields?: Record<string, string>;

  constructor(
    code: ErrorCodeValue,
    status: number,
    message: string,
    fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}

export const badRequest = (message: string, fields?: Record<string, string>) =>
  new AppError(ErrorCode.VALIDATION_FAILED, 400, message, fields);

export const unauthenticated = () =>
  new AppError(ErrorCode.UNAUTHENTICATED, 401, "Sign in to continue.");

export const forbidden = () =>
  new AppError(ErrorCode.FORBIDDEN, 403, "You do not have access to this resource.");

export const notFound = (message = "Not found.") =>
  new AppError(ErrorCode.NOT_FOUND, 404, message);

export const conflict = (message: string) =>
  new AppError(ErrorCode.CONFLICT, 409, message);

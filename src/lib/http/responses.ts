import { NextResponse } from "next/server";

export type ApiMeta = {
  page?: number;
  perPage?: number;
  total?: number;
  requestId?: string;
};

export type ApiSuccess<T> = { data: T; meta?: ApiMeta };

export type ApiFailure = {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
    requestId?: string;
  };
};

export function ok<T>(data: T, meta?: ApiMeta, status = 200) {
  return NextResponse.json<ApiSuccess<T>>({ data, meta }, { status });
}

export function created<T>(data: T, meta?: ApiMeta) {
  return ok(data, meta, 201);
}

export function noContent() {
  return new NextResponse(null, { status: 204 });
}

export function fail(
  status: number,
  code: string,
  message: string,
  options?: { fields?: Record<string, string>; requestId?: string },
) {
  return NextResponse.json<ApiFailure>(
    {
      error: {
        code,
        message,
        fields: options?.fields,
        requestId: options?.requestId,
      },
    },
    { status },
  );
}

export function paginate(page: number, perPage: number) {
  return { skip: (page - 1) * perPage, take: perPage };
}

import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {
      error: message,
      ...(details !== undefined ? { details } : {}),
    },
    { status }
  );
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    const firstIssue = error.issues[0];
    return fail(
      firstIssue?.message ?? "Validation failed",
      422,
      error.issues.map((i) => ({ path: i.path.join("."), message: i.message }))
    );
  }

  if (error instanceof Error) {
    // Handle Prisma unique constraint / foreign key errors cleanly
    const code = (error as { code?: string }).code;
    if (code === "P2002") {
      return fail("A record with this unique value already exists", 409);
    }
    if (code === "P2003") {
      return fail("Cannot complete operation because this record is referenced by other records", 409);
    }
    if (code === "P2025") {
      return fail("Requested record was not found", 404);
    }
    return fail(error.message, 400);
  }

  return fail("Internal server error", 500);
}

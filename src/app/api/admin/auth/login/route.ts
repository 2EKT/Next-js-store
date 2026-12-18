import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAdminCookieOptions,
  signAdminToken,
  verifyPassword,
} from "@/lib/security/auth";
import { getClientIp, loginRateLimiter } from "@/lib/security/rate-limit";
import { loginSchema } from "@/lib/validators/schemas";
import { fail, handleApiError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const limit = loginRateLimiter.check(`login:${ip}`);
    if (!limit.allowed) {
      return fail(
        `Too many login attempts. Try again in ${limit.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user || user.role !== "ADMIN" || user.status !== "ACTIVE") {
      return fail("Invalid email or password", 401);
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return fail("Invalid email or password", 401);
    }

    const token = await signAdminToken({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
    response.cookies.set({
      ...getAdminCookieOptions(),
      value: token,
    });

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}

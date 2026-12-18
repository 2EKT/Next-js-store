import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCartSessionId } from "@/lib/security/auth";
import { getClientIp, reviewRateLimiter } from "@/lib/security/rate-limit";
import { reviewSchema } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const limit = reviewRateLimiter.check(`review:${ip}`);
    if (!limit.allowed) {
      return fail(
        `Too many review submissions. Please retry in ${limit.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await request.json();
    const parsed = reviewSchema.parse(body);
    const sessionId = await getCartSessionId();

    const product = await prisma.product.findUnique({
      where: { id: parsed.productId },
      select: { id: true },
    });
    if (!product) {
      return fail("Product not found", 404);
    }

    const review = await prisma.review.create({
      data: {
        productId: parsed.productId,
        sessionId,
        name: parsed.name,
        email: parsed.email,
        comment: parsed.comment,
        star: parsed.star,
      },
    });

    return ok(review, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

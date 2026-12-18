import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClientIp, contactRateLimiter } from "@/lib/security/rate-limit";
import { contactSchema } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const limit = contactRateLimiter.check(`contact:${ip}`);
    if (!limit.allowed) {
      return fail(
        `Too many messages sent. Please wait ${limit.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await request.json();
    const parsed = contactSchema.parse(body);

    const saved = await prisma.contactMessage.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        subject: parsed.subject,
        message: parsed.message,
        ip,
      },
    });

    return ok({ id: saved.id, message: "Your message has been sent successfully!" }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

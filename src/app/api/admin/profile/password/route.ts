import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAdminSession,
  hashPassword,
  verifyPassword,
} from "@/lib/security/auth";
import { passwordChangeSchema } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const body = await request.json();
    const parsed = passwordChangeSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { id: Number(session.sub) },
    });
    if (!user) return fail("User not found", 404);

    const valid = await verifyPassword(parsed.currentPassword, user.passwordHash);
    if (!valid) {
      return fail("Current password is incorrect", 400);
    }

    const passwordHash = await hashPassword(parsed.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    return ok({ updated: true });
  } catch (error) {
    return handleApiError(error);
  }
}

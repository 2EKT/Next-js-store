import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/auth";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const { id } = await context.params;
    const msgId = Number(id);
    if (!Number.isInteger(msgId) || msgId <= 0) {
      return fail("Invalid message ID", 400);
    }

    const body = await request.json();
    const isRead = Boolean(body?.isRead);

    const updated = await prisma.contactMessage.update({
      where: { id: msgId },
      data: { isRead },
    });
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

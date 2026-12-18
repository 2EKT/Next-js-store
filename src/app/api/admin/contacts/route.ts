import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/auth";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });
    return ok(messages);
  } catch (error) {
    return handleApiError(error);
  }
}

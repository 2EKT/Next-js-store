import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/auth";
import { profileUpdateSchema } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const user = await prisma.user.findUnique({
      where: { id: Number(session.sub) },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatar: true,
        country: true,
        address: true,
        aboutMe: true,
        role: true,
      },
    });
    if (!user) return fail("User not found", 404);
    return ok(user);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const body = await request.json();
    const parsed = profileUpdateSchema.parse(body);

    const updated = await prisma.user.update({
      where: { id: Number(session.sub) },
      data: {
        name: parsed.name,
        email: parsed.email.toLowerCase(),
        phone: parsed.phone ?? null,
        country: parsed.country ?? null,
        address: parsed.address ?? null,
        aboutMe: parsed.aboutMe ?? null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        country: true,
        address: true,
        aboutMe: true,
      },
    });

    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

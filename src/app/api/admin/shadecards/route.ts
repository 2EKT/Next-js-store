import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/auth";
import { shadeCardSchema, slugify } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const cards = await prisma.shadeCard.findMany({
      orderBy: { createdAt: "desc" },
    });
    return ok(cards);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const body = await request.json();
    const parsed = shadeCardSchema.parse(body);

    const baseSlug = slugify(parsed.title) || `shadecard-${Date.now()}`;
    const existing = await prisma.shadeCard.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const card = await prisma.shadeCard.create({
      data: {
        title: parsed.title,
        slug,
        description: parsed.description ?? null,
        image: parsed.image ?? null,
        pdfFile: parsed.pdfFile,
      },
    });
    return ok(card, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

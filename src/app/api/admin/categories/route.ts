import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/auth";
import { categorySchema, slugify } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const categories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { createdAt: "desc" },
    });
    return ok(categories);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const body = await request.json();
    const parsed = categorySchema.parse(body);

    const baseSlug = slugify(parsed.title) || `category-${Date.now()}`;
    const existing = await prisma.category.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const category = await prisma.category.create({
      data: {
        title: parsed.title,
        slug,
        status: parsed.status,
        image: parsed.image ?? null,
      },
    });
    return ok(category, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

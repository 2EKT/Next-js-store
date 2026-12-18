import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCartSessionId } from "@/lib/security/auth";
import { cartAddSchema } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const sessionId = await getCartSessionId();
    const items = await prisma.cartItem.findMany({
      where: { sessionId },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            image: true,
            ogPrice: true,
            salePrice: true,
            inStock: true,
            quantities: true,
            colorNumber: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const mapped = items.map((item) => {
      const unitPrice = Number(item.product.salePrice);
      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        lineTotal: Math.round(unitPrice * item.quantity * 100) / 100,
        product: {
          ...item.product,
          ogPrice: Number(item.product.ogPrice),
          salePrice: unitPrice,
        },
      };
    });

    const totalAmount =
      Math.round(mapped.reduce((sum, i) => sum + i.lineTotal, 0) * 100) / 100;
    const itemCount = mapped.reduce((sum, i) => sum + i.quantity, 0);

    return ok({ items: mapped, totalAmount, itemCount });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = cartAddSchema.parse(body);
    const sessionId = await getCartSessionId();

    const product = await prisma.product.findUnique({
      where: { id: parsed.productId },
      select: { id: true, status: true, inStock: true, quantities: true, title: true },
    });

    if (!product || product.status !== "ACTIVE") {
      return fail("Product is not available", 404);
    }
    if (!product.inStock || product.quantities < parsed.quantity) {
      return fail("Insufficient stock for this product", 409);
    }

    const existing = await prisma.cartItem.findUnique({
      where: {
        sessionId_productId: { sessionId, productId: parsed.productId },
      },
    });

    const nextQuantity = Math.min(100, (existing?.quantity ?? 0) + parsed.quantity);
    if (nextQuantity > product.quantities) {
      return fail(`Only ${product.quantities} units available in stock`, 409);
    }

    const saved = await prisma.cartItem.upsert({
      where: {
        sessionId_productId: { sessionId, productId: parsed.productId },
      },
      update: { quantity: nextQuantity },
      create: {
        sessionId,
        productId: parsed.productId,
        quantity: parsed.quantity,
      },
    });

    return ok(saved, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

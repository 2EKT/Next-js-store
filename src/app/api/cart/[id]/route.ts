import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCartSessionId } from "@/lib/security/auth";
import { cartUpdateSchema } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const cartItemId = Number(id);
    if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
      return fail("Invalid cart item ID", 400);
    }

    const body = await request.json();
    const { quantity } = cartUpdateSchema.parse(body);
    const sessionId = await getCartSessionId();

    const item = await prisma.cartItem.findFirst({
      where: { id: cartItemId, sessionId },
      include: { product: { select: { inStock: true, quantities: true } } },
    });

    if (!item) {
      return fail("Cart item not found", 404);
    }
    if (!item.product.inStock || quantity > item.product.quantities) {
      return fail(`Only ${item.product.quantities} units available`, 409);
    }

    const updated = await prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity },
    });

    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const cartItemId = Number(id);
    if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
      return fail("Invalid cart item ID", 400);
    }

    const sessionId = await getCartSessionId();
    const deleted = await prisma.cartItem.deleteMany({
      where: { id: cartItemId, sessionId },
    });

    if (deleted.count === 0) {
      return fail("Cart item not found", 404);
    }

    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}

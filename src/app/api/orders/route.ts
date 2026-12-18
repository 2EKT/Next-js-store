import crypto from "crypto";
import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCartSessionId } from "@/lib/security/auth";
import { getClientIp, orderRateLimiter } from "@/lib/security/rate-limit";
import { orderConfirmSchema } from "@/lib/validators/schemas";
import { calculateServerOrderSummary } from "@/lib/domain/pricing";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const limit = orderRateLimiter.check(`order:${ip}`);
    if (!limit.allowed) {
      return fail(
        `Too many order attempts. Please retry in ${limit.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await request.json();
    const parsed = orderConfirmSchema.parse(body);
    const sessionId = await getCartSessionId();

    const cartItems = await prisma.cartItem.findMany({
      where: { sessionId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return fail("Your cart is empty", 400);
    }

    // Authoritative server-side pricing & stock verification
    const summary = calculateServerOrderSummary(
      cartItems.map((ci) => ({
        productId: ci.productId,
        productTitle: ci.product.title,
        ogPrice: Number(ci.product.ogPrice),
        salePrice: Number(ci.product.salePrice),
        inStock: ci.product.inStock,
        availableStock: ci.product.quantities,
        quantity: ci.quantity,
      }))
    );

    const orderNumber = `ORD-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          sessionId,
          firstName: parsed.firstName,
          lastName: parsed.lastName,
          email: parsed.email,
          phoneNumber: parsed.phoneNumber,
          state: parsed.state,
          city: parsed.city,
          address: parsed.address,
          zip: parsed.zip,
          note: parsed.note ?? null,
          totalAmount: summary.totalAmount,
          paymentMethod: parsed.paymentMethod,
          paymentStatus: "UNPAID",
          status: "PROCESSING",
          items: {
            create: summary.lines.map((line) => ({
              productId: line.productId,
              productTitle: line.productTitle,
              unitPrice: line.unitPrice,
              quantity: line.quantity,
              lineTotal: line.lineTotal,
            })),
          },
        },
        include: { items: true },
      });

      // Deduct inventory
      for (const line of summary.lines) {
        const updatedProduct = await tx.product.update({
          where: { id: line.productId },
          data: { quantities: { decrement: line.quantity } },
        });
        if (updatedProduct.quantities <= 0) {
          await tx.product.update({
            where: { id: line.productId },
            data: { inStock: false, quantities: 0 },
          });
        }
      }

      // Clear user's cart
      await tx.cartItem.deleteMany({ where: { sessionId } });

      return created;
    });

    return ok(
      {
        orderNumber: order.orderNumber,
        totalAmount: Number(order.totalAmount),
        status: order.status,
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}

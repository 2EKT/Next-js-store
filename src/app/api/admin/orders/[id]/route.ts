import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/auth";
import { orderStatusSchema } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const { id } = await context.params;
    const orderId = Number(id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return fail("Invalid order ID", 400);
    }

    const body = await request.json();
    const parsed = orderStatusSchema.parse(body);

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: parsed.status,
        ...(parsed.paymentStatus ? { paymentStatus: parsed.paymentStatus } : {}),
      },
    });

    return ok({
      ...updated,
      totalAmount: Number(updated.totalAmount),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

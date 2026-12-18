import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/auth";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const orders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    return ok(
      orders.map((o) => ({
        ...o,
        totalAmount: Number(o.totalAmount),
        items: o.items.map((i) => ({
          ...i,
          unitPrice: Number(i.unitPrice),
          lineTotal: Number(i.lineTotal),
        })),
      }))
    );
  } catch (error) {
    return handleApiError(error);
  }
}

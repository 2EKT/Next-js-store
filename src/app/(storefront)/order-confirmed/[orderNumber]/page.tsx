import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/domain/pricing";

export const metadata = {
  title: "Order Confirmed",
};

export default async function OrderConfirmedPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  let order = null;
  try {
    order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    });
  } catch {
    order = null;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <Card>
        <CardHeader className="text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <CardTitle className="mt-3 text-2xl">Thank You for Your Order!</CardTitle>
          <p className="text-sm text-slate-500">
            Order Number:{" "}
            <span className="font-mono font-semibold text-slate-900">{orderNumber}</span>
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {order ? (
            <>
              <div className="rounded-lg bg-slate-50 p-4 text-sm">
                <p className="font-semibold text-slate-900">
                  Delivering to: {order.firstName} {order.lastName}
                </p>
                <p className="text-slate-600">
                  {order.address}, {order.city}, {order.state} {order.zip}
                </p>
                <p className="text-slate-600">{order.phoneNumber}</p>
              </div>
              <div className="space-y-2 border-t pt-4 text-sm">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.productTitle} × {item.quantity}
                    </span>
                    <span className="font-medium">
                      {formatCurrency(Number(item.lineTotal))}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between border-t pt-3 text-base font-bold">
                  <span>Total Payable ({order.paymentMethod})</span>
                  <span>{formatCurrency(Number(order.totalAmount))}</span>
                </div>
              </div>
            </>
          ) : (
            <p className="text-center text-sm text-slate-600">
              Your order has been recorded and our dispatch team will confirm shortly.
            </p>
          )}
          <div className="flex justify-center gap-3 pt-4">
            <Link href="/shop">
              <Button className="bg-[#2E3092] hover:bg-[#232578]">
                Continue Shopping
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline">Back to Home</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

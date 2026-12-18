"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/domain/pricing";

interface OrderRow {
  id: number;
  orderNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  city: string;
  address: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: "UNPAID" | "PAID" | "REFUNDED";
  status: "PROCESSING" | "COMPLETE" | "CANCELLED";
  createdAt: string;
  items: { id: number; productTitle: string; quantity: number }[];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      const json = await res.json();
      if (res.ok) setOrders(json.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateOrder = async (
    id: number,
    status: "PROCESSING" | "COMPLETE" | "CANCELLED",
    paymentStatus?: "UNPAID" | "PAID" | "REFUNDED"
  ) => {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, ...(paymentStatus ? { paymentStatus } : {}) }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Failed to update order");
      return;
    }
    toast.success(`Order updated to ${status}`);
    await load();
  };

  const badgeClass = (status: string) => {
    if (status === "COMPLETE") return "bg-emerald-100 text-emerald-800";
    if (status === "CANCELLED") return "bg-red-100 text-red-800";
    return "bg-amber-100 text-amber-800";
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Orders</h2>
        <p className="text-sm text-slate-500">
          Track deliveries, confirm payments, and update order fulfillment status.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Customer Orders ({orders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No orders yet.</p>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((o) => (
                      <TableRow key={o.id}>
                        <TableCell className="font-mono text-xs font-semibold">
                          {o.orderNumber}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">
                            {o.firstName} {o.lastName}
                          </div>
                          <div className="text-xs text-slate-500">
                            {o.city} · {o.phoneNumber}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[200px] text-xs text-slate-600">
                          {o.items.map((i) => `${i.productTitle} (×${i.quantity})`).join(", ")}
                        </TableCell>
                        <TableCell className="font-semibold">
                          {formatCurrency(o.totalAmount)}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <Badge className={`w-fit ${badgeClass(o.status)}`}>
                              {o.status}
                            </Badge>
                            <span className="text-[11px] text-slate-500">
                              {o.paymentMethod} · {o.paymentStatus}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateOrder(o.id, "COMPLETE", "PAID")}
                            >
                              Complete
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => updateOrder(o.id, "CANCELLED")}
                            >
                              Cancel
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-3 md:hidden">
                {orders.map((o) => (
                  <div key={o.id} className="space-y-2 rounded-lg border p-3.5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold">
                        {o.orderNumber}
                      </span>
                      <Badge className={badgeClass(o.status)}>{o.status}</Badge>
                    </div>
                    <p className="font-semibold text-slate-900">
                      {o.firstName} {o.lastName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {o.address}, {o.city} · {o.phoneNumber}
                    </p>
                    <p className="text-sm font-bold text-[#2E3092]">
                      {formatCurrency(o.totalAmount)} ({o.paymentStatus})
                    </p>
                    <div className="flex gap-2 border-t pt-2.5">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => updateOrder(o.id, "COMPLETE", "PAID")}
                      >
                        Mark Complete
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="flex-1"
                        onClick={() => updateOrder(o.id, "CANCELLED")}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

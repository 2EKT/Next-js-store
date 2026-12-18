import Link from "next/link";
import {
  CheckCircle2,
  DollarSign,
  Mail,
  Package,
  Smile,
  Truck,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { getAdminDashboardStats } from "@/server/data";
import { formatCurrency } from "@/lib/domain/pricing";

export const metadata = {
  title: "Admin Dashboard",
};

function statusBadgeVariant(status: string) {
  if (status === "COMPLETE") return "bg-emerald-100 text-emerald-800 hover:bg-emerald-100";
  if (status === "CANCELLED") return "bg-red-100 text-red-800 hover:bg-red-100";
  return "bg-amber-100 text-amber-800 hover:bg-amber-100";
}

export default async function AdminDashboardPage() {
  const { data: stats } = await getAdminDashboardStats();

  const totalOrders =
    stats.completedOrders + stats.processingOrders + stats.cancelledOrders;
  const completedPct = totalOrders
    ? Math.round((stats.completedOrders / totalOrders) * 100)
    : 0;
  const processingPct = totalOrders
    ? Math.round((stats.processingOrders / totalOrders) * 100)
    : 0;
  const cancelledPct = totalOrders
    ? Math.round((stats.cancelledOrders / totalOrders) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Net Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">
              {formatCurrency(stats.netRevenue)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              From {stats.completedOrders} completed orders
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Orders Completed
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-[#2E3092]" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">
              {stats.completedOrders}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats.processingOrders} currently processing
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Active Products
            </CardTitle>
            <Package className="h-4 w-4 text-sky-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">
              {stats.activeProducts}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Across {stats.totalCategories} categories
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Customer Satisfaction
            </CardTitle>
            <Smile className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">
              {stats.customerSatisfaction}%
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Based on {stats.totalReviews} verified reviews
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Order Distribution & Unread Inbox */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Latest customer orders across Pakistan.</CardDescription>
            </div>
            <Link href="/admin/orders">
              <Button variant="outline" size="sm">
                Manage All Orders
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs font-semibold">
                        {order.orderNumber}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{order.customerName}</div>
                        <div className="text-xs text-slate-500">{order.email}</div>
                      </TableCell>
                      <TableCell>{order.city}</TableCell>
                      <TableCell>
                        <Badge className={statusBadgeVariant(order.status)}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatCurrency(order.totalAmount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Cards */}
            <div className="grid gap-3 md:hidden">
              {stats.recentOrders.map((order) => (
                <div key={order.id} className="rounded-lg border bg-white p-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold">
                      {order.orderNumber}
                    </span>
                    <Badge className={statusBadgeVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </div>
                  <p className="mt-1.5 font-medium text-slate-900">
                    {order.customerName}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                    <span>{order.city}</span>
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Order Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {[
                { label: "Completed", pct: completedPct, color: "bg-emerald-500" },
                { label: "Processing", pct: processingPct, color: "bg-amber-500" },
                { label: "Cancelled", pct: cancelledPct, color: "bg-red-500" },
              ].map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600">{bar.label}</span>
                    <span className="font-semibold">{bar.pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${bar.color}`}
                      style={{ width: `${bar.pct}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between border-t pt-3 text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-[#2E3092]" />
                  Cash on Delivery Orders
                </span>
                <span className="font-semibold text-slate-900">{stats.codOrders}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Customer Inbox</CardTitle>
              <Mail className="h-4 w-4 text-[#2E3092]" />
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-600">
                You have{" "}
                <span className="font-bold text-slate-900">
                  {stats.unreadMessages}
                </span>{" "}
                unread contact inquiries.
              </p>
              <Link href="/admin/messages">
                <Button variant="outline" size="sm" className="w-full">
                  Open Inbox
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

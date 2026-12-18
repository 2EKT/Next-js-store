"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/domain/pricing";

interface CartLine {
  id: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  product: {
    id: number;
    title: string;
    slug: string;
    image: string;
    colorNumber: string | null;
    quantities: number;
  };
}

export function CartClient() {
  const router = useRouter();
  const [items, setItems] = useState<CartLine[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadCart = async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (!res.ok) {
        setItems([]);
        return;
      }
      const json = await res.json();
      setItems(json.data?.items ?? []);
      setTotalAmount(json.data?.totalAmount ?? 0);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQty = async (id: number, quantity: number) => {
    if (quantity < 1) return;
    const res = await fetch(`/api/cart/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Failed to update quantity");
      return;
    }
    await loadCart();
    router.refresh();
  };

  const removeItem = async (id: number) => {
    const res = await fetch(`/api/cart/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to remove item");
      return;
    }
    toast.success("Item removed from cart");
    await loadCart();
    router.refresh();
  };

  if (loading) {
    return <p className="py-12 text-center text-slate-500">Loading your cart...</p>;
  }

  if (items.length === 0) {
    return (
      <Card className="mx-auto max-w-lg py-12 text-center">
        <CardContent className="space-y-4">
          <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="text-xl font-semibold text-slate-900">Your cart is empty</h2>
          <p className="text-sm text-slate-500">
            Explore our interior emulsions, exterior weather shields, and primers.
          </p>
          <Link href="/shop">
            <Button className="bg-[#2E3092] hover:bg-[#232578]">Browse Shop</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {items.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <img
                src={item.product.image}
                alt={item.product.title}
                className="h-20 w-20 shrink-0 rounded-md bg-slate-100 object-contain p-2"
              />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/shop/${item.product.slug}`}
                  className="font-semibold text-slate-900 hover:text-[#2E3092]"
                >
                  {item.product.title}
                </Link>
                {item.product.colorNumber && (
                  <p className="text-xs text-slate-500">{item.product.colorNumber}</p>
                )}
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {formatCurrency(item.unitPrice)} each
                </p>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="flex items-center rounded-md border">
                  <button
                    type="button"
                    className="px-2.5 py-1 hover:bg-slate-100"
                    onClick={() => updateQty(item.id, item.quantity - 1)}
                    aria-label="Decrease"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-sm font-medium">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    className="px-2.5 py-1 hover:bg-slate-100"
                    onClick={() => updateQty(item.id, item.quantity + 1)}
                    aria-label="Increase"
                  >
                    +
                  </button>
                </div>
                <p className="min-w-[90px] text-right font-bold text-slate-900">
                  {formatCurrency(item.lineTotal)}
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatCurrency(totalAmount)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Delivery</span>
            <span className="text-emerald-600">Free</span>
          </div>
          <div className="flex justify-between border-t pt-3 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(totalAmount)}</span>
          </div>
        </CardContent>
        <CardFooter>
          <Link href="/checkout" className="w-full">
            <Button className="w-full gap-2 bg-[#2E3092] hover:bg-[#232578]">
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

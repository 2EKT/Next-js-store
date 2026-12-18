"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Check } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/domain/pricing";
import type { PublicProduct } from "@/server/data";

export function ProductCard({ product }: { product: PublicProduct }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const hasDiscount = product.salePrice < product.ogPrice;
  const discountPct = hasDiscount
    ? Math.round(((product.ogPrice - product.salePrice) / product.ogPrice) * 100)
    : 0;

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not add to cart");
        return;
      }
      setAdded(true);
      toast.success(`Added "${product.title}" to cart`);
      router.refresh();
      setTimeout(() => setAdded(false), 1800);
    } catch {
      toast.error("Network error while adding to cart");
    } finally {
      setAdding(false);
    }
  };

  return (
    <Card className="group flex h-full flex-col overflow-hidden border-slate-200 transition-shadow hover:shadow-md">
      <Link
        href={`/shop/${product.slug}`}
        className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-100 p-4"
      >
        <img
          src={product.image}
          alt={product.title}
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="bg-white/90 text-slate-800">
            {product.paintType}
          </Badge>
          {hasDiscount && (
            <Badge className="bg-[#9C2A10] text-white">-{discountPct}%</Badge>
          )}
        </div>
        {!product.inStock && (
          <Badge variant="destructive" className="absolute right-3 top-3">
            Out of Stock
          </Badge>
        )}
      </Link>

      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#0054A5]">
          {product.categoryTitle}
        </p>
        <Link href={`/shop/${product.slug}`}>
          <h3 className="line-clamp-1 text-base font-bold text-black hover:text-[#0054A5]">
            {product.title}
          </h3>
        </Link>
        <p className="line-clamp-2 text-sm text-[#687179]">
          {product.shortDescription}
        </p>
        {product.colorNumber && (
          <p className="text-xs text-[#687179]">Shade: {product.colorNumber}</p>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2 border-t bg-[#F2F4F7] p-4">
        <div className="flex flex-col">
          <span className="text-base font-bold text-black">
            {formatCurrency(product.salePrice)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-slate-400 line-through">
              {formatCurrency(product.ogPrice)}
            </span>
          )}
        </div>
        <Button
          size="sm"
          disabled={!product.inStock || adding}
          onClick={handleAddToCart}
          className="gap-1.5 rounded-[10px] bg-[#0054A5] text-white hover:bg-[#003E7A]"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              Added
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              {adding ? "Adding..." : "Add"}
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

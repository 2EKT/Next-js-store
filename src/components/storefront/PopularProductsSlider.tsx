"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { PublicProduct } from "@/server/data";

export function PopularProductsSlider({ products }: { products: PublicProduct[] }) {
  const router = useRouter();
  const [buyingId, setBuyingId] = useState<number | null>(null);

  const handleBuyNow = async (productId: number) => {
    setBuyingId(productId);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not add product to cart");
        return;
      }
      router.refresh();
      router.push("/checkout");
    } catch {
      toast.error("Network error while adding to cart");
    } finally {
      setBuyingId(null);
    }
  };

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-3xl font-bold tracking-tight text-black sm:text-[40px] sm:leading-[1.2]">
              Our most popular products
            </h2>
            <Link
              href="/shop"
              className="text-[15px] font-semibold text-[#0054A5] hover:underline"
            >
              View All Products →
            </Link>
          </div>
          <p className="max-w-4xl text-[15px] leading-relaxed text-[#687179]">
            We have a large number of finishes, including matt for a smooth look, satin
            for subtle shine, semi-gloss for durability, and gloss for a high-shine,
            reflective surface. Our range serves different sectors and choices to bring
            the results of your choice — whether matt or glossy for all kinds of
            structures.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 6).map((product) => (
            <div
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-[#F2F4F7] transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lg"
            >
              <Link
                href={`/shop/${product.slug}`}
                className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-white p-6"
              >
                <img
                  src={product.image}
                  alt={product.title}
                  loading="lazy"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </Link>

              <div className="flex flex-1 flex-col items-center px-6 py-6 text-center">
                <h3 className="text-lg font-bold text-black transition-colors group-hover:text-[#0054A5]">
                  <Link href={`/shop/${product.slug}`}>{product.title}</Link>
                </h3>

                {/* 5-Star Rating (original starIcon.svg) */}
                <ul className="mt-2.5 flex items-center justify-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <li key={i}>
                      <img
                        src="/images/icons/starIcon.svg"
                        alt="star"
                        className="h-4 w-4"
                      />
                    </li>
                  ))}
                </ul>

                <p className="mt-3 line-clamp-2 text-sm text-[#687179]">
                  {product.shortDescription}
                </p>

                <p className="mt-4 text-lg font-bold text-[#000]">
                  Rs: {Math.round(product.salePrice).toLocaleString("en-PK")}
                </p>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!product.inStock || buyingId === product.id}
                    onClick={() => handleBuyNow(product.id)}
                    className="rounded-[10px] bg-[#0054A5] px-6 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#003E7A] disabled:opacity-50"
                  >
                    {buyingId === product.id ? "Adding..." : "Buy Now"}
                  </button>
                  <Link
                    href={`/shop/${product.slug}`}
                    className="rounded-[10px] border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#2B1E16] transition-colors hover:border-[#0054A5] hover:text-[#0054A5]"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { ProductCard } from "@/components/storefront/ProductCard";
import { getActiveCategories, getActiveProducts } from "@/server/data";

export const metadata = {
  title: "Shop Paints",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; paintType?: string }>;
}) {
  const params = await searchParams;
  const paintType =
    params.paintType === "INTERIOR" ||
    params.paintType === "EXTERIOR" ||
    params.paintType === "BOTH"
      ? params.paintType
      : undefined;

  const [{ data: categories }, { data: products }] = await Promise.all([
    getActiveCategories(),
    getActiveProducts({
      categorySlug: params.category,
      query: params.q,
      paintType,
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#0054A5]">
          Paint Store Store
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-black sm:text-[38px]">
          Our Paint Products
        </h1>
      </div>

      {/* Original 2-Column Layout: Left #F2F4F7 Category Sidebar + Right Search & Products */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Left Sidebar */}
        <aside className="order-2 space-y-6 lg:order-1">
          <div className="rounded-xl bg-[#F2F4F7] p-6">
            <h2 className="mb-4 border-b border-slate-200 pb-3 text-lg font-bold text-black">
              Categories
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/shop"
                  className={`flex items-center gap-2 rounded-md px-2.5 py-2 font-medium transition-colors ${
                    !params.category
                      ? "bg-[#0054A5] text-white"
                      : "text-[#2B1E16] hover:bg-white hover:text-[#0054A5]"
                  }`}
                >
                  <ChevronRight className="h-4 w-4 shrink-0" />
                  <span>All Products</span>
                </Link>
              </li>
              {categories.map((cat) => {
                const active = params.category === cat.slug;
                return (
                  <li key={cat.id}>
                    <Link
                      href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                      className={`flex items-center gap-2 rounded-md px-2.5 py-2 font-medium transition-colors ${
                        active
                          ? "bg-[#0054A5] text-white"
                          : "text-[#2B1E16] hover:bg-white hover:text-[#0054A5]"
                      }`}
                    >
                      <ChevronRight className="h-4 w-4 shrink-0" />
                      <span>{cat.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Right Main Column */}
        <div className="order-1 space-y-6 lg:order-2 lg:col-span-3">
          {/* Search Bar matching original #F2F4F7 widget */}
          <form
            action="/shop"
            method="GET"
            className="flex flex-wrap items-center gap-3 rounded-xl bg-[#F2F4F7] p-4"
          >
            {params.category && (
              <input type="hidden" name="category" value={params.category} />
            )}
            <div className="relative flex-1">
              <input
                type="search"
                name="q"
                defaultValue={params.q ?? ""}
                placeholder="Search paint products, finishes, or color codes..."
                className="h-11 w-full rounded-md border border-slate-200 bg-white pl-4 pr-11 text-sm text-[#2B1E16] focus:border-[#0054A5] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded bg-[#0054A5] text-white hover:bg-[#003E7A]"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
            <span className="text-xs font-medium text-[#687179]">
              Showing {products.length} {products.length === 1 ? "result" : "results"}
            </span>
          </form>

          {products.length === 0 ? (
            <div className="rounded-xl bg-[#F2F4F7] py-16 text-center">
              <p className="text-base font-semibold text-black">
                No paints matched your search.
              </p>
              <Link
                href="/shop"
                className="mt-2 inline-block text-sm font-semibold text-[#0054A5] hover:underline"
              >
                Reset filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

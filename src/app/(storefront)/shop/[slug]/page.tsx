import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductBySlug } from "@/server/data";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data: product } = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-6 flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-slate-900">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-slate-900">
          Shop
        </Link>
        <span>/</span>
        <span className="font-medium text-slate-900">{product.title}</span>
      </nav>

      <ProductDetailClient product={product} />
    </div>
  );
}

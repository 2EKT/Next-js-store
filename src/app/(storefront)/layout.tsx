import { StorefrontHeader } from "@/components/storefront/StorefrontHeader";
import { StorefrontFooter } from "@/components/storefront/StorefrontFooter";
import { getCurrentCartCount, getShadeCards } from "@/server/data";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cartCount, { data: shadeCards }] = await Promise.all([
    getCurrentCartCount(),
    getShadeCards(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <StorefrontHeader cartCount={cartCount} shadeCards={shadeCards} />
      <main className="flex-1">{children}</main>
      <StorefrontFooter />
    </div>
  );
}

import { CartClient } from "@/components/storefront/CartClient";

export const metadata = {
  title: "Shopping Cart",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight text-slate-900">
        Your Shopping Cart
      </h1>
      <CartClient />
    </div>
  );
}

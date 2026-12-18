import { CheckoutClient } from "@/components/storefront/CheckoutClient";

export const metadata = {
  title: "Checkout",
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight text-slate-900">
        Secure Checkout
      </h1>
      <CheckoutClient />
    </div>
  );
}

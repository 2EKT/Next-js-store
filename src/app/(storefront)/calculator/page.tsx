import { getActiveProducts } from "@/server/data";
import { PaintCalculatorClient } from "@/components/storefront/PaintCalculatorClient";

export const metadata = {
  title: "Paint Coverage Calculator",
};

export default async function CalculatorPage() {
  const { data: products } = await getActiveProducts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Paint Store Paint Calculator
        </h1>
        <p className="text-sm text-slate-600">
          Estimate the exact Liters and Gallons required for interior rooms (2 coats,
          walls + ceiling) or exterior facades (1 coat), automatically deducting doors
          and windows.
        </p>
      </div>

      <PaintCalculatorClient products={products} />
    </div>
  );
}

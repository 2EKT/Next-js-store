import { describe, it, expect } from "vitest";
import { calculateServerOrderSummary, formatCurrency } from "@/lib/domain/pricing";

describe("Server-Side Order Pricing Engine (Edge Cases)", () => {
  it("computes authoritative totals using salePrice in integer cents without float drift", () => {
    const summary = calculateServerOrderSummary([
      {
        productId: 1,
        productTitle: "Royal Silk",
        ogPrice: 100.5,
        salePrice: 19.99,
        inStock: true,
        availableStock: 10,
        quantity: 3,
      },
      {
        productId: 2,
        productTitle: "Wall Primer",
        ogPrice: 50,
        salePrice: 0.1,
        inStock: true,
        availableStock: 10,
        quantity: 2,
      },
    ]);

    expect(summary.lines[0].lineTotal).toBe(59.97);
    expect(summary.lines[1].lineTotal).toBe(0.2);
    expect(summary.totalAmount).toBe(60.17);
    expect(summary.itemCount).toBe(5);
  });

  it("rejects empty cart", () => {
    expect(() => calculateServerOrderSummary([])).toThrow(/empty cart/i);
  });

  it("rejects zero, negative, or fractional quantities", () => {
    const base = {
      productId: 1,
      productTitle: "Matte Emulsion",
      ogPrice: 1000,
      salePrice: 900,
      inStock: true,
      availableStock: 10,
    };

    expect(() => calculateServerOrderSummary([{ ...base, quantity: 0 }])).toThrow(
      /invalid quantity/i
    );
    expect(() => calculateServerOrderSummary([{ ...base, quantity: -2 }])).toThrow(
      /invalid quantity/i
    );
    expect(() => calculateServerOrderSummary([{ ...base, quantity: 1.5 }])).toThrow(
      /invalid quantity/i
    );
  });

  it("rejects out-of-stock products or quantities exceeding available inventory", () => {
    expect(() =>
      calculateServerOrderSummary([
        {
          productId: 1,
          productTitle: "WeatherGuard",
          ogPrice: 5000,
          salePrice: 4500,
          inStock: false,
          availableStock: 10,
          quantity: 1,
        },
      ])
    ).toThrow(/not have enough stock/i);

    expect(() =>
      calculateServerOrderSummary([
        {
          productId: 1,
          productTitle: "WeatherGuard",
          ogPrice: 5000,
          salePrice: 4500,
          inStock: true,
          availableStock: 2,
          quantity: 3,
        },
      ])
    ).toThrow(/not have enough stock/i);
  });

  it("formats currency safely even on NaN", () => {
    expect(formatCurrency(4850)).toContain("4,850");
    expect(formatCurrency(Number.NaN)).toBe("Rs. 0");
  });
});

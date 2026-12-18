export interface PricableCartLine {
  productId: number;
  productTitle: string;
  ogPrice: number;
  salePrice: number;
  inStock: boolean;
  availableStock: number;
  quantity: number;
}

export interface ComputedOrderLine {
  productId: number;
  productTitle: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ComputedOrderSummary {
  lines: ComputedOrderLine[];
  totalAmount: number;
  itemCount: number;
}

function toCents(amount: number): number {
  return Math.round(amount * 100);
}

function fromCents(cents: number): number {
  return Math.round(cents) / 100;
}

/**
 * Server-side authoritative pricing calculator.
 * Never trusts client-submitted totals; uses integer cents to prevent floating-point drift.
 */
export function calculateServerOrderSummary(
  items: PricableCartLine[]
): ComputedOrderSummary {
  if (!items || items.length === 0) {
    throw new Error("Cannot create an order from an empty cart");
  }

  let totalCents = 0;
  let itemCount = 0;
  const lines: ComputedOrderLine[] = [];

  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new Error(`Invalid quantity for product "${item.productTitle}"`);
    }
    if (!item.inStock || item.availableStock < item.quantity) {
      throw new Error(
        `Product "${item.productTitle}" does not have enough stock (requested ${item.quantity}, available ${item.availableStock})`
      );
    }

    const effectivePrice =
      item.salePrice > 0 && item.salePrice <= item.ogPrice
        ? item.salePrice
        : item.ogPrice;

    if (!Number.isFinite(effectivePrice) || effectivePrice <= 0) {
      throw new Error(`Invalid price configured for product "${item.productTitle}"`);
    }

    const unitCents = toCents(effectivePrice);
    const lineCents = unitCents * item.quantity;
    totalCents += lineCents;
    itemCount += item.quantity;

    lines.push({
      productId: item.productId,
      productTitle: item.productTitle,
      unitPrice: fromCents(unitCents),
      quantity: item.quantity,
      lineTotal: fromCents(lineCents),
    });
  }

  return {
    lines,
    totalAmount: fromCents(totalCents),
    itemCount,
  };
}

export function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(num)) return "Rs. 0";
  return `Rs. ${num.toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

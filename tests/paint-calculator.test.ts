import { describe, it, expect } from "vitest";
import {
  calculatePaintRequirement,
  DEFAULT_COVERAGE_SQFT_PER_LITER,
  DEFAULT_LITERS_PER_GALLON_PACK,
} from "@/lib/domain/paint-calculator";

describe("Paint Calculator Engine (Edge Cases)", () => {
  it("calculates standard interior room (2 coats, walls + ceiling) with doors and windows", () => {
    const res = calculatePaintRequirement({
      paintType: "INTERIOR",
      lengthFt: 14,
      widthFt: 12,
      heightFt: 10,
      doors: [{ width: 3, height: 7 }],
      windows: [{ width: 4, height: 4 }],
      coverageSqFtPerLiter: 140,
      litersPerGallonPack: 3.64,
    });

    // Gross wall: (14 + 12) * 10 * 2 = 520; Openings: 21 + 16 = 37; Net: 483
    // Ceiling: 14 * 12 = 168
    expect(res.grossWallSqFt).toBe(520);
    expect(res.openingsSqFt).toBe(37);
    expect(res.netWallSqFt).toBe(483);
    expect(res.ceilingSqFt).toBe(168);
    expect(res.coats).toBe(2);
    expect(res.wallLiters).toBeCloseTo((483 / 140) * 2, 2);
    expect(res.ceilingLiters).toBeCloseTo((168 / 140) * 2, 2);
    expect(res.totalLiters).toBeCloseTo(((483 + 168) / 140) * 2, 2);
  });

  it("calculates exterior facade (1 coat, no ceiling)", () => {
    const res = calculatePaintRequirement({
      paintType: "EXTERIOR",
      totalSqFt: 800,
      doors: [{ width: 4, height: 8 }],
      windows: [{ width: 5, height: 4 }],
      coverageSqFtPerLiter: 100,
      litersPerGallonPack: 4,
    });

    expect(res.coats).toBe(1);
    expect(res.ceilingSqFt).toBe(0);
    expect(res.ceilingLiters).toBe(0);
    expect(res.netWallSqFt).toBe(800 - 32 - 20);
    expect(res.totalLiters).toBe(7.48);
    expect(res.totalGallons).toBe(1.87);
  });

  it("clamps net wall area to 0 when doors/windows exceed wall area (never negative)", () => {
    const res = calculatePaintRequirement({
      paintType: "INTERIOR",
      lengthFt: 5,
      widthFt: 5,
      heightFt: 5, // 100 sq.ft walls
      doors: [{ width: 20, height: 20 }], // 400 sq.ft door
      coverageSqFtPerLiter: 120,
      litersPerGallonPack: 3.64,
    });

    expect(res.netWallSqFt).toBe(0);
    expect(res.wallLiters).toBe(0);
    expect(res.wallGallons).toBe(0);
    expect(res.ceilingSqFt).toBe(25);
    expect(res.totalLiters).toBeGreaterThan(0);
  });

  it("falls back to default coverage and pack size on 0, negative, or NaN inputs", () => {
    const res = calculatePaintRequirement({
      paintType: "EXTERIOR",
      totalSqFt: DEFAULT_COVERAGE_SQFT_PER_LITER,
      coverageSqFtPerLiter: 0,
      litersPerGallonPack: -5,
    });

    expect(res.wallLiters).toBe(1);
    expect(res.wallGallons).toBeCloseTo(1 / DEFAULT_LITERS_PER_GALLON_PACK, 2);
  });

  it("sanitizes negative, NaN, and Infinity room dimensions safely to 0", () => {
    const res = calculatePaintRequirement({
      paintType: "INTERIOR",
      lengthFt: -10,
      widthFt: Number.NaN,
      heightFt: Number.POSITIVE_INFINITY,
      doors: [{ width: -3, height: 7 }],
    });

    expect(res.totalLiters).toBe(0);
    expect(res.totalGallons).toBe(0);
  });

  it("applies +20% porous wall multiplier accurately", () => {
    const smooth = calculatePaintRequirement({
      paintType: "EXTERIOR",
      totalSqFt: 500,
      coverageSqFtPerLiter: 100,
      litersPerGallonPack: 5,
      isPorousSurface: false,
    });
    const porous = calculatePaintRequirement({
      paintType: "EXTERIOR",
      totalSqFt: 500,
      coverageSqFtPerLiter: 100,
      litersPerGallonPack: 5,
      isPorousSurface: true,
    });

    expect(smooth.totalLiters).toBe(5);
    expect(porous.totalLiters).toBe(6);
  });
});

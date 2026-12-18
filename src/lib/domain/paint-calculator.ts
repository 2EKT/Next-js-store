export interface OpeningDimension {
  width: number;
  height: number;
}

export interface PaintCalculationInput {
  paintType: "INTERIOR" | "EXTERIOR";
  lengthFt?: number;
  widthFt?: number;
  heightFt?: number;
  totalSqFt?: number;
  doors?: OpeningDimension[];
  windows?: OpeningDimension[];
  coverageSqFtPerLiter?: number;
  litersPerGallonPack?: number;
  isPorousSurface?: boolean;
}

export interface PaintCalculationResult {
  grossWallSqFt: number;
  openingsSqFt: number;
  netWallSqFt: number;
  ceilingSqFt: number;
  coats: number;
  wallLiters: number;
  wallGallons: number;
  ceilingLiters: number;
  ceilingGallons: number;
  totalLiters: number;
  totalGallons: number;
}

export const DEFAULT_COVERAGE_SQFT_PER_LITER = 119.79;
export const DEFAULT_LITERS_PER_GALLON_PACK = 3.64;

function sanitizePositive(value: number | undefined, fallback = 0): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return fallback;
  }
  return value;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Pure paint estimation engine preserving Paint Store's interior (2 coats, walls + ceiling)
 * and exterior (1 coat, total area) calculation with edge-case guards.
 */
export function calculatePaintRequirement(
  input: PaintCalculationInput
): PaintCalculationResult {
  const coverage =
    typeof input.coverageSqFtPerLiter === "number" &&
    Number.isFinite(input.coverageSqFtPerLiter) &&
    input.coverageSqFtPerLiter > 0
      ? input.coverageSqFtPerLiter
      : DEFAULT_COVERAGE_SQFT_PER_LITER;

  const packSize =
    typeof input.litersPerGallonPack === "number" &&
    Number.isFinite(input.litersPerGallonPack) &&
    input.litersPerGallonPack > 0
      ? input.litersPerGallonPack
      : DEFAULT_LITERS_PER_GALLON_PACK;

  const doorsArea = (input.doors ?? []).reduce(
    (sum, d) => sum + sanitizePositive(d.width) * sanitizePositive(d.height),
    0
  );
  const windowsArea = (input.windows ?? []).reduce(
    (sum, w) => sum + sanitizePositive(w.width) * sanitizePositive(w.height),
    0
  );
  const openingsSqFt = doorsArea + windowsArea;

  const isExterior = input.paintType === "EXTERIOR";
  const length = sanitizePositive(input.lengthFt);
  const width = sanitizePositive(input.widthFt);
  const height = sanitizePositive(input.heightFt);
  const directSqFt = sanitizePositive(input.totalSqFt);

  const grossWallSqFt = isExterior
    ? directSqFt
    : directSqFt > 0 && length === 0 && width === 0
      ? directSqFt
      : (length + width) * height * 2;

  const netWallSqFt = Math.max(0, grossWallSqFt - openingsSqFt);
  const ceilingSqFt = isExterior ? 0 : length * width;
  const coats = isExterior ? 1 : 2;
  const surfaceFactor = input.isPorousSurface ? 1.2 : 1.0;

  const wallLitersRaw = (netWallSqFt / coverage) * coats * surfaceFactor;
  const ceilingLitersRaw = (ceilingSqFt / coverage) * coats * surfaceFactor;

  const wallGallonsRaw = wallLitersRaw / packSize;
  const ceilingGallonsRaw = ceilingLitersRaw / packSize;

  return {
    grossWallSqFt: round2(grossWallSqFt),
    openingsSqFt: round2(openingsSqFt),
    netWallSqFt: round2(netWallSqFt),
    ceilingSqFt: round2(ceilingSqFt),
    coats,
    wallLiters: round2(wallLitersRaw),
    wallGallons: round2(wallGallonsRaw),
    ceilingLiters: round2(ceilingLitersRaw),
    ceilingGallons: round2(ceilingGallonsRaw),
    totalLiters: round2(wallLitersRaw + ceilingLitersRaw),
    totalGallons: round2(wallGallonsRaw + ceilingGallonsRaw),
  };
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Printer, RotateCcw, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  calculatePaintRequirement,
  DEFAULT_COVERAGE_SQFT_PER_LITER,
  DEFAULT_LITERS_PER_GALLON_PACK,
  type OpeningDimension,
} from "@/lib/domain/paint-calculator";
import type { PublicProduct } from "@/server/data";

export function PaintCalculatorClient({ products }: { products: PublicProduct[] }) {
  const [paintType, setPaintType] = useState<"INTERIOR" | "EXTERIOR">("INTERIOR");
  const [selectedProductId, setSelectedProductId] = useState<string>(
    products[0] ? String(products[0].id) : ""
  );
  const [lengthFt, setLengthFt] = useState<string>("14");
  const [widthFt, setWidthFt] = useState<string>("12");
  const [heightFt, setHeightFt] = useState<string>("10");
  const [totalSqFt, setTotalSqFt] = useState<string>("600");
  const [doors, setDoors] = useState<OpeningDimension[]>([{ width: 3, height: 7 }]);
  const [windows, setWindows] = useState<OpeningDimension[]>([{ width: 4, height: 4 }]);
  const [isPorousSurface, setIsPorousSurface] = useState(false);

  const filteredProducts = useMemo(() => {
    const matches = products.filter(
      (p) => p.paintType === paintType || p.paintType === "BOTH"
    );
    return matches.length > 0 ? matches : products;
  }, [products, paintType]);

  const selectedProduct = useMemo(() => {
    return (
      filteredProducts.find((p) => String(p.id) === selectedProductId) ??
      filteredProducts[0] ??
      null
    );
  }, [filteredProducts, selectedProductId]);

  const result = useMemo(() => {
    return calculatePaintRequirement({
      paintType,
      lengthFt: Number(lengthFt) || 0,
      widthFt: Number(widthFt) || 0,
      heightFt: Number(heightFt) || 0,
      totalSqFt: Number(totalSqFt) || 0,
      doors,
      windows,
      coverageSqFtPerLiter:
        selectedProduct?.coverageArea ?? DEFAULT_COVERAGE_SQFT_PER_LITER,
      litersPerGallonPack:
        selectedProduct?.qualityPack ?? DEFAULT_LITERS_PER_GALLON_PACK,
      isPorousSurface,
    });
  }, [
    paintType,
    lengthFt,
    widthFt,
    heightFt,
    totalSqFt,
    doors,
    windows,
    selectedProduct,
    isPorousSurface,
  ]);

  const updateOpening = (
    setter: React.Dispatch<React.SetStateAction<OpeningDimension[]>>,
    idx: number,
    field: "width" | "height",
    value: string
  ) => {
    setter((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, [field]: Math.max(0, Number(value) || 0) } : item
      )
    );
  };

  const handleReset = () => {
    setLengthFt("0");
    setWidthFt("0");
    setHeightFt("0");
    setTotalSqFt("0");
    setDoors([]);
    setWindows([]);
    setIsPorousSurface(false);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Step 1: Product Selection */}
      <Card>
        <CardHeader>
          <Badge className="w-fit bg-[#2E3092] text-white">Step 1</Badge>
          <CardTitle className="mt-2">Select Paint Product</CardTitle>
          <CardDescription>
            Choose interior or exterior and pick a Paint Store coating.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="paintType">Surface Type</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={paintType === "INTERIOR" ? "default" : "outline"}
                className={
                  paintType === "INTERIOR" ? "bg-[#2E3092] hover:bg-[#232578]" : ""
                }
                onClick={() => setPaintType("INTERIOR")}
              >
                Interior (2 Coats)
              </Button>
              <Button
                type="button"
                variant={paintType === "EXTERIOR" ? "default" : "outline"}
                className={
                  paintType === "EXTERIOR" ? "bg-[#2E3092] hover:bg-[#232578]" : ""
                }
                onClick={() => setPaintType("EXTERIOR")}
              >
                Exterior (1 Coat)
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="productSelect">Paint Store Product</Label>
            <select
              id="productSelect"
              value={selectedProduct ? String(selectedProduct.id) : ""}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {filteredProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.coverageArea ?? DEFAULT_COVERAGE_SQFT_PER_LITER} sq.ft/L)
                </option>
              ))}
            </select>
          </div>

          {selectedProduct && (
            <div className="rounded-lg border bg-slate-50 p-4 text-center">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.title}
                className="mx-auto h-40 object-contain"
              />
              <p className="mt-3 text-sm font-semibold text-slate-900">
                {selectedProduct.title}
              </p>
              <p className="text-xs text-slate-500">
                Coverage: {selectedProduct.coverageArea ?? DEFAULT_COVERAGE_SQFT_PER_LITER} sq.ft/L Â· Pack:{" "}
                {selectedProduct.qualityPack ?? DEFAULT_LITERS_PER_GALLON_PACK} L/Gallon
              </p>
            </div>
          )}

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <Label htmlFor="porousToggle" className="text-sm font-medium">
                Porous / Rough Wall (+20%)
              </Label>
              <p className="text-xs text-slate-500">
                Enable for unpainted plaster or textured surfaces.
              </p>
            </div>
            <Switch
              id="porousToggle"
              checked={isPorousSurface}
              onCheckedChange={setIsPorousSurface}
            />
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Room Measurements */}
      <Card>
        <CardHeader>
          <Badge className="w-fit bg-[#2E3092] text-white">Step 2</Badge>
          <CardTitle className="mt-2">Room Measurements</CardTitle>
          <CardDescription>
            Enter dimensions in feet and subtract doors or windows.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {paintType === "EXTERIOR" ? (
            <div className="space-y-2">
              <Label htmlFor="totalSqFt">Total Exterior Surface Area (sq. ft)</Label>
              <Input
                id="totalSqFt"
                type="number"
                min={0}
                value={totalSqFt}
                onChange={(e) => setTotalSqFt(e.target.value)}
                placeholder="e.g. 600"
              />
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="roomLength">Length (ft)</Label>
                <Input
                  id="roomLength"
                  type="number"
                  min={0}
                  value={lengthFt}
                  onChange={(e) => setLengthFt(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="roomWidth">Width (ft)</Label>
                <Input
                  id="roomWidth"
                  type="number"
                  min={0}
                  value={widthFt}
                  onChange={(e) => setWidthFt(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="roomHeight">Height (ft)</Label>
                <Input
                  id="roomHeight"
                  type="number"
                  min={0}
                  value={heightFt}
                  onChange={(e) => setHeightFt(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Doors */}
          <div className="space-y-2 border-t pt-3">
            <div className="flex items-center justify-between">
              <Label>Doors to Subtract (ft)</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1"
                onClick={() => setDoors((d) => [...d, { width: 3, height: 7 }])}
              >
                <Plus className="h-3.5 w-3.5" /> Add Door
              </Button>
            </div>
            {doors.map((door, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  value={door.width}
                  onChange={(e) => updateOpening(setDoors, i, "width", e.target.value)}
                  placeholder="W"
                  aria-label={`Door ${i + 1} width`}
                />
                <span className="text-xs text-slate-400">Ã—</span>
                <Input
                  type="number"
                  min={0}
                  value={door.height}
                  onChange={(e) => updateOpening(setDoors, i, "height", e.target.value)}
                  placeholder="H"
                  aria-label={`Door ${i + 1} height`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setDoors((d) => d.filter((_, idx) => idx !== i))}
                  aria-label="Remove door"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>

          {/* Windows */}
          <div className="space-y-2 border-t pt-3">
            <div className="flex items-center justify-between">
              <Label>Windows to Subtract (ft)</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1"
                onClick={() => setWindows((w) => [...w, { width: 4, height: 4 }])}
              >
                <Plus className="h-3.5 w-3.5" /> Add Window
              </Button>
            </div>
            {windows.map((win, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  value={win.width}
                  onChange={(e) => updateOpening(setWindows, i, "width", e.target.value)}
                  placeholder="W"
                  aria-label={`Window ${i + 1} width`}
                />
                <span className="text-xs text-slate-400">Ã—</span>
                <Input
                  type="number"
                  min={0}
                  value={win.height}
                  onChange={(e) => updateOpening(setWindows, i, "height", e.target.value)}
                  placeholder="H"
                  aria-label={`Window ${i + 1} height`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setWindows((w) => w.filter((_, idx) => idx !== i))}
                  aria-label="Remove window"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step 3: Live Paint Estimate */}
      <Card className="border-[#2E3092]/20 bg-slate-50/70">
        <CardHeader>
          <Badge className="w-fit bg-[#9C2A10] text-white">Step 3</Badge>
          <CardTitle className="mt-2">Paint Required</CardTitle>
          <CardDescription>
            Calculated for {result.coats} {result.coats === 1 ? "coat" : "coats"}
            {isPorousSurface ? " (+20% porous allowance)" : ""}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border bg-white p-3">
              <p className="text-xs text-slate-500">Net Wall Area</p>
              <p className="text-lg font-bold text-slate-900">
                {result.netWallSqFt} sq.ft
              </p>
            </div>
            <div className="rounded-lg border bg-white p-3">
              <p className="text-xs text-slate-500">Openings Deducted</p>
              <p className="text-lg font-bold text-slate-900">
                {result.openingsSqFt} sq.ft
              </p>
            </div>
          </div>

          <div className="space-y-2.5 rounded-lg border bg-white p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Wall Paint</span>
              <span className="font-semibold text-slate-900">
                {result.wallLiters} L = {result.wallGallons} Gal
              </span>
            </div>
            {paintType === "INTERIOR" && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Ceiling Paint</span>
                <span className="font-semibold text-slate-900">
                  {result.ceilingLiters} L = {result.ceilingGallons} Gal
                </span>
              </div>
            )}
            <div className="flex items-center justify-between border-t pt-2.5 text-base font-bold text-[#2E3092]">
              <span>Total Required</span>
              <span>
                {result.totalLiters} L ({result.totalGallons} Gal)
              </span>
            </div>
          </div>

          <p className="rounded-md bg-blue-50 p-3 text-xs leading-relaxed text-slate-600">
            Estimates assume smooth prepared walls. For newly plastered, rough, or
            dark-to-light repainting, toggle the <strong>+20% Porous Wall</strong>{" "}
            option above.
          </p>

          <div className="flex flex-col gap-2">
            {selectedProduct && (
              <Link href={`/shop/${selectedProduct.slug}`}>
                <Button className="w-full bg-[#2E3092] hover:bg-[#232578]">
                  View &amp; Order Selected Paint
                </Button>
              </Link>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                className="gap-1.5"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" /> Print
              </Button>
              <Button
                type="button"
                className="gap-1.5 bg-[#9C2A10] text-white hover:bg-[#7d210c]"
                onClick={handleReset}
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

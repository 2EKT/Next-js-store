import { type NextRequest } from "next/server";
import { getActiveProducts } from "@/server/data";
import { ok, handleApiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const categorySlug = searchParams.get("category") ?? undefined;
    const query = searchParams.get("q")?.trim() || undefined;
    const rawPaintType = searchParams.get("paintType")?.toUpperCase();
    const paintType =
      rawPaintType === "INTERIOR" || rawPaintType === "EXTERIOR" || rawPaintType === "BOTH"
        ? rawPaintType
        : undefined;

    const { data, isDemoMode } = await getActiveProducts({
      categorySlug,
      query,
      paintType,
    });

    return ok({ products: data, isDemoMode });
  } catch (error) {
    return handleApiError(error);
  }
}

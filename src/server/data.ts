import { prisma } from "@/lib/prisma";
import { getCartSessionId } from "@/lib/security/auth";

export interface PublicCategory {
  id: number;
  title: string;
  slug: string;
  image: string | null;
  status: "ACTIVE" | "INACTIVE";
  _count?: { products: number };
}

export interface PublicProduct {
  id: number;
  title: string;
  slug: string;
  categoryId: number;
  categoryTitle: string;
  shortDescription: string;
  longDescription: string;
  image: string;
  ogPrice: number;
  salePrice: number;
  inStock: boolean;
  quantities: number;
  colorNumber: string | null;
  coverageArea: number | null;
  qualityPack: number | null;
  paintType: "INTERIOR" | "EXTERIOR" | "BOTH";
  status: "ACTIVE" | "INACTIVE";
}

export interface PublicShadeCard {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  pdfFile: string;
  image: string | null;
}

export const DEMO_CATEGORIES: PublicCategory[] = [
  { id: 1, title: "Interior Emulsions", slug: "interior-emulsions", image: "/uploads/categories/1736257148.jpg", status: "ACTIVE", _count: { products: 2 } },
  { id: 2, title: "Exterior Weather Shield", slug: "exterior-weather-shield", image: "/uploads/categories/1736257195.jpg", status: "ACTIVE", _count: { products: 2 } },
  { id: 3, title: "Silk & Satin Finishes", slug: "silk-satin-finishes", image: "/uploads/categories/1736339576.jpg", status: "ACTIVE", _count: { products: 1 } },
  { id: 4, title: "Primers & Sealers", slug: "primers-sealers", image: "/uploads/categories/1736423099.jpg", status: "ACTIVE", _count: { products: 1 } },
];

export const DEMO_PRODUCTS: PublicProduct[] = [
  {
    id: 1,
    title: "Paint Store Royal Silk Emulsion",
    slug: "paint-store-royal-silk-emulsion",
    categoryId: 3,
    categoryTitle: "Silk & Satin Finishes",
    shortDescription: "Washable luxury silk finish with anti-stain technology for living rooms and bedrooms.",
    longDescription: "Paint Store Royal Silk Emulsion delivers a smooth, luminous sheen with superior washability, low VOC formula, and effortless stain removal.",
    image: "/uploads/products/1738935448.png",
    ogPrice: 5400,
    salePrice: 4850,
    inStock: true,
    quantities: 85,
    colorNumber: "SS-101 Ivory Pearl",
    coverageArea: 140,
    qualityPack: 3.64,
    paintType: "INTERIOR",
    status: "ACTIVE",
  },
  {
    id: 2,
    title: "Paint Store Matte Plastic Emulsion",
    slug: "paint-store-matte-plastic-emulsion",
    categoryId: 1,
    categoryTitle: "Interior Emulsions",
    shortDescription: "Rich flat-matte interior emulsion that hides minor wall imperfections effortlessly.",
    longDescription: "Formulated for high opacity and smooth roller application across interior plaster and drywall.",
    image: "/uploads/products/1738935481.png",
    ogPrice: 4200,
    salePrice: 3790,
    inStock: true,
    quantities: 120,
    colorNumber: "SS-204 Warm Linen",
    coverageArea: 130,
    qualityPack: 3.64,
    paintType: "INTERIOR",
    status: "ACTIVE",
  },
  {
    id: 3,
    title: "Paint Store WeatherGuard Exterior",
    slug: "paint-store-weatherguard-exterior",
    categoryId: 2,
    categoryTitle: "Exterior Weather Shield",
    shortDescription: "All-season UV, rain, and algae resistant exterior acrylic paint.",
    longDescription: "Engineered to withstand harsh sun, monsoon rain, and dust for up to 7 years.",
    image: "/uploads/products/1738935448.png",
    ogPrice: 6500,
    salePrice: 5950,
    inStock: true,
    quantities: 60,
    colorNumber: "SS-312 Sandstone Mist",
    coverageArea: 110,
    qualityPack: 3.64,
    paintType: "EXTERIOR",
    status: "ACTIVE",
  },
  {
    id: 4,
    title: "Paint Store Aqua Wall Primer",
    slug: "paint-store-aqua-wall-primer",
    categoryId: 4,
    categoryTitle: "Primers & Sealers",
    shortDescription: "High-adhesion alkali-resistant water-based primer for new and repainted walls.",
    longDescription: "Seals porous plaster surfaces and boosts topcoat coverage by up to 20%.",
    image: "/uploads/products/1738935481.png",
    ogPrice: 3400,
    salePrice: 3100,
    inStock: true,
    quantities: 95,
    colorNumber: "SS-001 Pure Base White",
    coverageArea: 150,
    qualityPack: 3.64,
    paintType: "BOTH",
    status: "ACTIVE",
  },
];

export const DEMO_SHADE_CARDS: PublicShadeCard[] = [
  {
    id: 1,
    title: "Royal Silk Interior Palette",
    slug: "royal-silk-interior-palette",
    description: "Curated warm neutrals, pastels, and rich jewel tones crafted for modern interiors.",
    image: "/uploads/shadecards/1736844264.jpg",
    pdfFile: "/uploads/pdfs/1736844265.pdf",
  },
  {
    id: 2,
    title: "WeatherGuard Exterior Collection",
    slug: "weatherguard-exterior-collection",
    description: "UV-stable architectural shades engineered for lasting exterior facades.",
    image: "/uploads/shadecards/1736844453.jpg",
    pdfFile: "/uploads/pdfs/1736844454.pdf",
  },
  {
    id: 3,
    title: "Classic Enamel & Wood Tones",
    slug: "classic-enamel-wood-tones",
    description: "High-gloss enamels and natural wood finishes for doors, frames, and metalwork.",
    image: "/uploads/shadecards/1736844507.jpg",
    pdfFile: "/uploads/pdfs/1736844508.pdf",
  },
  {
    id: 4,
    title: "Designer Feature Wall Shades",
    slug: "designer-feature-wall-shades",
    description: "Bold statement colors and textured decorative finishes for standout rooms.",
    image: "/uploads/shadecards/1736844524.jpg",
    pdfFile: "/uploads/pdfs/1736844524.pdf",
  },
];

async function withDevFallback<T>(query: () => Promise<T>, fallback: T): Promise<{ data: T; isDemoMode: boolean }> {
  try {
    const data = await query();
    return { data, isDemoMode: false };
  } catch (err) {
    if (
      process.env.NODE_ENV !== "production" ||
      process.env.ALLOW_DEMO_FALLBACK === "true"
    ) {
      return { data: fallback, isDemoMode: true };
    }
    throw err;
  }
}

export async function getActiveCategories() {
  return withDevFallback(async () => {
    const rows = await prisma.category.findMany({
      where: { status: "ACTIVE" },
      include: { _count: { select: { products: true } } },
      orderBy: { id: "asc" },
    });
    return rows as PublicCategory[];
  }, DEMO_CATEGORIES);
}

export async function getActiveProducts(filters?: {
  categorySlug?: string;
  query?: string;
  paintType?: "INTERIOR" | "EXTERIOR" | "BOTH";
}) {
  return withDevFallback(async () => {
    const rows = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        ...(filters?.categorySlug
          ? { category: { slug: filters.categorySlug } }
          : {}),
        ...(filters?.paintType ? { paintType: filters.paintType } : {}),
        ...(filters?.query
          ? {
              OR: [
                { title: { contains: filters.query, mode: "insensitive" } },
                { shortDescription: { contains: filters.query, mode: "insensitive" } },
                { colorNumber: { contains: filters.query, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { category: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    });

    return rows.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      categoryId: p.categoryId,
      categoryTitle: p.category.title,
      shortDescription: p.shortDescription,
      longDescription: p.longDescription,
      image: p.image,
      ogPrice: Number(p.ogPrice),
      salePrice: Number(p.salePrice),
      inStock: p.inStock,
      quantities: p.quantities,
      colorNumber: p.colorNumber,
      coverageArea: p.coverageArea,
      qualityPack: p.qualityPack,
      paintType: p.paintType,
      status: p.status,
    }));
  }, DEMO_PRODUCTS.filter((p) => {
    if (filters?.query) {
      const q = filters.query.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
      );
    }
    return true;
  }));
}

export async function getProductBySlug(slug: string) {
  return withDevFallback(async () => {
    const p = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: { select: { title: true, slug: true } },
        reviews: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!p) return null;
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      categoryId: p.categoryId,
      categoryTitle: p.category.title,
      shortDescription: p.shortDescription,
      longDescription: p.longDescription,
      image: p.image,
      ogPrice: Number(p.ogPrice),
      salePrice: Number(p.salePrice),
      inStock: p.inStock,
      quantities: p.quantities,
      colorNumber: p.colorNumber,
      coverageArea: p.coverageArea,
      qualityPack: p.qualityPack,
      paintType: p.paintType,
      status: p.status,
      reviews: p.reviews.map((r) => ({
        id: r.id,
        name: r.name,
        comment: r.comment,
        star: r.star,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  }, (() => {
    const found = DEMO_PRODUCTS.find((p) => p.slug === slug);
    if (!found) return null;
    return {
      ...found,
      reviews: [
        {
          id: 1,
          name: "Ayesha Khan",
          comment: "Covered our entire lounge in two coats with a gorgeous subtle sheen.",
          star: 5,
          createdAt: new Date().toISOString(),
        },
      ],
    };
  })());
}

export async function getShadeCards() {
  return withDevFallback(async () => {
    return prisma.shadeCard.findMany({ orderBy: { createdAt: "desc" } });
  }, DEMO_SHADE_CARDS);
}

export async function getCurrentCartCount(): Promise<number> {
  try {
    const sessionId = await getCartSessionId();
    const agg = await prisma.cartItem.aggregate({
      where: { sessionId },
      _sum: { quantity: true },
    });
    return agg._sum.quantity ?? 0;
  } catch {
    return 0;
  }
}

export async function getAdminDashboardStats() {
  return withDevFallback(
    async () => {
      const [
        completedOrders,
        processingOrders,
        cancelledOrders,
        codOrders,
        revenueAgg,
        activeProducts,
        totalCategories,
        reviewAgg,
        unreadMessages,
        recentOrders,
      ] = await Promise.all([
        prisma.order.count({ where: { status: "COMPLETE" } }),
        prisma.order.count({ where: { status: "PROCESSING" } }),
        prisma.order.count({ where: { status: "CANCELLED" } }),
        prisma.order.count({ where: { paymentMethod: "COD" } }),
        prisma.order.aggregate({
          where: { status: "COMPLETE" },
          _sum: { totalAmount: true },
        }),
        prisma.product.count({ where: { status: "ACTIVE" } }),
        prisma.category.count(),
        prisma.review.aggregate({ _avg: { star: true }, _count: { id: true } }),
        prisma.contactMessage.count({ where: { isRead: false } }),
        prisma.order.findMany({
          take: 6,
          orderBy: { createdAt: "desc" },
          include: { items: true },
        }),
      ]);

      const avgStar = reviewAgg._avg.star ?? 0;
      return {
        completedOrders,
        processingOrders,
        cancelledOrders,
        codOrders,
        netRevenue: Number(revenueAgg._sum.totalAmount ?? 0),
        activeProducts,
        totalCategories,
        customerSatisfaction: Math.round(avgStar * 20),
        totalReviews: reviewAgg._count.id,
        unreadMessages,
        recentOrders: recentOrders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          customerName: `${o.firstName} ${o.lastName}`,
          email: o.email,
          city: o.city,
          totalAmount: Number(o.totalAmount),
          status: o.status,
          paymentMethod: o.paymentMethod,
          paymentStatus: o.paymentStatus,
          itemCount: o.items.reduce((acc, i) => acc + i.quantity, 0),
          createdAt: o.createdAt.toISOString(),
        })),
      };
    },
    {
      completedOrders: 14,
      processingOrders: 5,
      cancelledOrders: 1,
      codOrders: 18,
      netRevenue: 148500,
      activeProducts: 6,
      totalCategories: 6,
      customerSatisfaction: 94,
      totalReviews: 12,
      unreadMessages: 2,
      recentOrders: [
        {
          id: 1,
          orderNumber: "ORD-2026-0001",
          customerName: "Hamza Malik",
          email: "hamza.malik@example.com",
          city: "Lahore",
          totalAmount: 9700,
          status: "COMPLETE" as const,
          paymentMethod: "COD" as const,
          paymentStatus: "PAID" as const,
          itemCount: 2,
          createdAt: new Date().toISOString(),
        },
        {
          id: 2,
          orderNumber: "ORD-2026-0002",
          customerName: "Sana Raza",
          email: "sana.raza@example.com",
          city: "Karachi",
          totalAmount: 11370,
          status: "PROCESSING" as const,
          paymentMethod: "COD" as const,
          paymentStatus: "UNPAID" as const,
          itemCount: 3,
          createdAt: new Date().toISOString(),
        },
      ],
    }
  );
}

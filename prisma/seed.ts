import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, PaintType, RecordStatus, UserRole, OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://paintstore:paintstore_dev_pass@localhost:5433/paintstore_db?schema=public";

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding Paint Store PostgreSQL database...");

  // 1. Admin User (credentials from env or safe defaults for local dev)
  const adminEmail = process.env.ADMIN_SEED_EMAIL ?? "admin@paintstore.com";
  const adminPassword = process.env.ADMIN_SEED_PASSWORD ?? "ChangeMe!2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: "Paint Store Admin",
      role: UserRole.ADMIN,
      status: RecordStatus.ACTIVE,
    },
    create: {
      name: "Paint Store Admin",
      email: adminEmail,
      passwordHash,
      role: UserRole.ADMIN,
      status: RecordStatus.ACTIVE,
      phone: "+92-300-0000000",
      country: "Pakistan",
      aboutMe: "Store administrator for Paint Store.",
    },
  });

  // 2. Categories (using copied authentic Paint Store category images)
  const categoryData = [
    {
      title: "Interior Emulsions",
      slug: "interior-emulsions",
      image: "/uploads/categories/1736257148.jpg",
      status: RecordStatus.ACTIVE,
    },
    {
      title: "Exterior Weather Shield",
      slug: "exterior-weather-shield",
      image: "/uploads/categories/1736257195.jpg",
      status: RecordStatus.ACTIVE,
    },
    {
      title: "Silk & Satin Finishes",
      slug: "silk-satin-finishes",
      image: "/uploads/categories/1736339576.jpg",
      status: RecordStatus.ACTIVE,
    },
    {
      title: "Primers & Sealers",
      slug: "primers-sealers",
      image: "/uploads/categories/1736423099.jpg",
      status: RecordStatus.ACTIVE,
    },
    {
      title: "Enamels & Wood Care",
      slug: "enamels-wood-care",
      image: "/uploads/categories/1736512008.jpg",
      status: RecordStatus.ACTIVE,
    },
    {
      title: "Texture & Decorative",
      slug: "texture-decorative",
      image: "/uploads/categories/1738134950.jpg",
      status: RecordStatus.ACTIVE,
    },
  ];

  const categories = new Map<string, number>();
  for (const cat of categoryData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories.set(cat.slug, saved.id);
  }

  // 3. Products (using copied authentic Paint Store product images & calculator coverage specs)
  const productsData = [
    {
      title: "Paint Store Royal Silk Emulsion",
      slug: "paint-store-royal-silk-emulsion",
      categoryId: categories.get("silk-satin-finishes")!,
      shortDescription: "Washable luxury silk finish with anti-stain technology for living rooms and bedrooms.",
      longDescription:
        "Paint Store Royal Silk Emulsion delivers a smooth, luminous sheen with superior washability, low VOC formula, and effortless stain removal. Ideal for high-traffic interior walls and ceilings.",
      image: "/uploads/products/1738935448.png",
      ogPrice: 5400,
      salePrice: 4850,
      inStock: true,
      quantities: 85,
      colorNumber: "SS-101 Ivory Pearl",
      coverageArea: 140,
      qualityPack: 3.64,
      paintType: PaintType.INTERIOR,
      status: RecordStatus.ACTIVE,
    },
    {
      title: "Paint Store Matte Plastic Emulsion",
      slug: "paint-store-matte-plastic-emulsion",
      categoryId: categories.get("interior-emulsions")!,
      shortDescription: "Rich flat-matte interior emulsion that hides minor wall imperfections effortlessly.",
      longDescription:
        "Formulated for high opacity and smooth roller application, Paint Store Matte Plastic Emulsion provides breathable, non-yellowing color depth across interior plaster and drywall.",
      image: "/uploads/products/1738935481.png",
      ogPrice: 4200,
      salePrice: 3790,
      inStock: true,
      quantities: 120,
      colorNumber: "SS-204 Warm Linen",
      coverageArea: 130,
      qualityPack: 3.64,
      paintType: PaintType.INTERIOR,
      status: RecordStatus.ACTIVE,
    },
    {
      title: "Paint Store WeatherGuard Exterior",
      slug: "paint-store-weatherguard-exterior",
      categoryId: categories.get("exterior-weather-shield")!,
      shortDescription: "All-season UV, rain, and algae resistant exterior acrylic paint.",
      longDescription:
        "Engineered to withstand harsh sun, monsoon rain, and dust, WeatherGuard Exterior forms a flexible elastomeric film that prevents peeling, chalking, and fungal growth for up to 7 years.",
      image: "/uploads/products/1738935448.png",
      ogPrice: 6500,
      salePrice: 5950,
      inStock: true,
      quantities: 60,
      colorNumber: "SS-312 Sandstone Mist",
      coverageArea: 110,
      qualityPack: 3.64,
      paintType: PaintType.EXTERIOR,
      status: RecordStatus.ACTIVE,
    },
    {
      title: "Paint Store Aqua Wall Primer",
      slug: "paint-store-aqua-wall-primer",
      categoryId: categories.get("primers-sealers")!,
      shortDescription: "High-adhesion alkali-resistant water-based primer for new and repainted walls.",
      longDescription:
        "Seals porous plaster surfaces, boosts topcoat coverage by up to 20%, and blocks efflorescence and damp patches before applying your finish coat.",
      image: "/uploads/products/1738935481.png",
      ogPrice: 3400,
      salePrice: 3100,
      inStock: true,
      quantities: 95,
      colorNumber: "SS-001 Pure Base White",
      coverageArea: 150,
      qualityPack: 3.64,
      paintType: PaintType.BOTH,
      status: RecordStatus.ACTIVE,
    },
    {
      title: "Paint Store Gloss Synthetic Enamel",
      slug: "paint-store-gloss-synthetic-enamel",
      categoryId: categories.get("enamels-wood-care")!,
      shortDescription: "Mirror-like hard-wearing gloss enamel for doors, trims, and metal gates.",
      longDescription:
        "Provides a tough, non-chipping protective gloss coat for wood and primed metal surfaces. Resists scratches, moisture, and household cleaners.",
      image: "/uploads/products/1738935448.png",
      ogPrice: 3900,
      salePrice: 3550,
      inStock: true,
      quantities: 50,
      colorNumber: "SS-509 Deep Navy",
      coverageArea: 120,
      qualityPack: 3.64,
      paintType: PaintType.BOTH,
      status: RecordStatus.ACTIVE,
    },
    {
      title: "Paint Store Velvet Texture Coat",
      slug: "paint-store-velvet-texture-coat",
      categoryId: categories.get("texture-decorative")!,
      shortDescription: "Architectural decorative texture finish for feature walls and exteriors.",
      longDescription:
        "Create bespoke travertine, sand, or combed patterns on accent walls and facades with high-build durability and weather resistance.",
      image: "/uploads/products/1738935481.png",
      ogPrice: 7200,
      salePrice: 6600,
      inStock: true,
      quantities: 35,
      colorNumber: "SS-610 Terracotta Clay",
      coverageArea: 85,
      qualityPack: 3.64,
      paintType: PaintType.EXTERIOR,
      status: RecordStatus.ACTIVE,
    },
  ];

  const productRecords: { id: number; title: string; salePrice: number }[] = [];
  for (const prod of productsData) {
    const saved = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: prod,
      create: prod,
    });
    productRecords.push({
      id: saved.id,
      title: saved.title,
      salePrice: Number(saved.salePrice),
    });
  }

  // 4. Shade Cards (using copied authentic Paint Store shade card images & PDFs)
  const shadeCardsData = [
    {
      title: "Royal Silk Interior Palette",
      slug: "royal-silk-interior-palette",
      description: "Curated warm neutrals, pastels, and rich jewel tones crafted for modern interiors.",
      image: "/uploads/shadecards/1736844264.jpg",
      pdfFile: "/uploads/pdfs/1736844265.pdf",
    },
    {
      title: "WeatherGuard Exterior Collection",
      slug: "weatherguard-exterior-collection",
      description: "UV-stable architectural shades engineered for lasting exterior facades.",
      image: "/uploads/shadecards/1736844453.jpg",
      pdfFile: "/uploads/pdfs/1736844454.pdf",
    },
    {
      title: "Classic Enamel & Wood Tones",
      slug: "classic-enamel-wood-tones",
      description: "High-gloss enamels and natural wood finishes for doors, frames, and metalwork.",
      image: "/uploads/shadecards/1736844507.jpg",
      pdfFile: "/uploads/pdfs/1736844508.pdf",
    },
    {
      title: "Designer Feature Wall Shades",
      slug: "designer-feature-wall-shades",
      description: "Bold statement colors and textured decorative finishes for standout rooms.",
      image: "/uploads/shadecards/1736844524.jpg",
      pdfFile: "/uploads/pdfs/1736844524.pdf",
    },
  ];

  for (const sc of shadeCardsData) {
    await prisma.shadeCard.upsert({
      where: { slug: sc.slug },
      update: sc,
      create: sc,
    });
  }

  // 5. Sample Reviews (idempotent check)
  const reviewCount = await prisma.review.count();
  if (reviewCount === 0 && productRecords.length >= 2) {
    await prisma.review.createMany({
      data: [
        {
          productId: productRecords[0].id,
          name: "Ayesha Khan",
          email: "ayesha@example.com",
          comment: "Covered our entire lounge in two coats with a gorgeous subtle sheen. Zero harsh smell!",
          star: 5,
        },
        {
          productId: productRecords[0].id,
          name: "Bilal Ahmed",
          email: "bilal@example.com",
          comment: "Very easy to wipe clean after kids drew on the hallway wall.",
          star: 5,
        },
        {
          productId: productRecords[1].id,
          name: "Usman Tariq",
          email: "usman@example.com",
          comment: "Smooth matte finish and great coverage per gallon.",
          star: 4,
        },
      ],
    });
  }

  // 6. Sample Orders (idempotent check)
  const existingOrder = await prisma.order.findUnique({
    where: { orderNumber: "ORD-2026-0001" },
  });
  if (!existingOrder && productRecords.length >= 2) {
    await prisma.order.create({
      data: {
        orderNumber: "ORD-2026-0001",
        firstName: "Hamza",
        lastName: "Malik",
        email: "hamza.malik@example.com",
        phoneNumber: "+92-321-5550199",
        state: "Punjab",
        city: "Lahore",
        address: "House 42-B, DHA Phase 5",
        zip: "54792",
        note: "Please deliver before 4 PM",
        totalAmount: productRecords[0].salePrice * 2,
        paymentMethod: PaymentMethod.COD,
        paymentStatus: PaymentStatus.PAID,
        status: OrderStatus.COMPLETE,
        items: {
          create: [
            {
              productId: productRecords[0].id,
              productTitle: productRecords[0].title,
              unitPrice: productRecords[0].salePrice,
              quantity: 2,
              lineTotal: productRecords[0].salePrice * 2,
            },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        orderNumber: "ORD-2026-0002",
        firstName: "Sana",
        lastName: "Raza",
        email: "sana.raza@example.com",
        phoneNumber: "+92-333-5550142",
        state: "Sindh",
        city: "Karachi",
        address: "Plot 18, Clifton Block 4",
        zip: "75600",
        totalAmount: productRecords[1].salePrice * 3,
        paymentMethod: PaymentMethod.COD,
        paymentStatus: PaymentStatus.UNPAID,
        status: OrderStatus.PROCESSING,
        items: {
          create: [
            {
              productId: productRecords[1].id,
              productTitle: productRecords[1].title,
              unitPrice: productRecords[1].salePrice,
              quantity: 3,
              lineTotal: productRecords[1].salePrice * 3,
            },
          ],
        },
      },
    });
  }

  // 7. Sample Contact Message
  const msgCount = await prisma.contactMessage.count();
  if (msgCount === 0) {
    await prisma.contactMessage.create({
      data: {
        name: "Zainab Noor",
        email: "zainab@example.com",
        subject: "Bulk order quote for commercial project",
        message: "Hello Paint Store team, we need 40 drums of WeatherGuard Exterior for an apartment complex in Islamabad.",
        ip: "127.0.0.1",
      },
    });
  }

  console.log(`Seed complete! Admin login: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });

import { HeroSlider } from "@/components/storefront/HeroSlider";
import { ShadeCardsSlider } from "@/components/storefront/ShadeCardsSlider";
import { PopularProductsSlider } from "@/components/storefront/PopularProductsSlider";
import { TestimonialsSlider } from "@/components/storefront/TestimonialsSlider";
import { getActiveProducts, getShadeCards } from "@/server/data";

export default async function HomePage() {
  const [{ data: products, isDemoMode }, { data: shadeCards }] = await Promise.all([
    getActiveProducts(),
    getShadeCards(),
  ]);

  return (
    <div className="flex flex-col bg-white">
      {isDemoMode && (
        <div className="border-b bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
          Running in local preview mode (PostgreSQL not connected yet). Start Docker or
          PostgreSQL and run{" "}
          <code className="font-mono font-semibold">npm run db:deploy &amp;&amp; npm run db:seed</code>.
        </div>
      )}

      {/* 1. Intro Hero Slider Section */}
      <HeroSlider />

      {/* 2. About Company Section (matches original overlapping main5 + main6 layout) */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Overlapping About Images */}
            <div className="relative mx-auto w-full max-w-lg pb-12 sm:pb-16">
              <div className="overflow-hidden rounded-xl shadow-md">
                <img
                  src="/images/about/main5.webp"
                  alt="Paint Store Interior Paint Craftsmanship"
                  loading="lazy"
                  className="h-[300px] w-full object-cover sm:h-[380px]"
                />
              </div>
              <div className="absolute bottom-0 right-0 w-[55%] overflow-hidden rounded-xl border-4 border-white shadow-xl">
                <img
                  src="/images/about/main6.webp"
                  alt="Paint Store Color Finishes"
                  loading="lazy"
                  className="h-[160px] w-full object-cover sm:h-[210px]"
                />
              </div>
            </div>

            {/* About Copy (authentic Paint Store text from original mainPage.blade.php) */}
            <div className="space-y-5">
              <p className="text-[15px] font-semibold tracking-wide text-[#0054A5]">
                About Company
              </p>
              <h2 className="text-3xl font-bold leading-tight tracking-tight text-black sm:text-[40px] sm:leading-[1.2]">
                Paint Store - The Best Paint Company in Pakistan
              </h2>
              <p className="text-[15px] leading-7 text-[#687179]">
                Paint Store is Pakistan&apos;s number one brand that brings you
                the best paints to beautify and protect your walls. We are the pioneers
                in the paint industry, known for delivering high-quality products that
                deal with industrial, residential, and commercial needs. With a large
                number of products and a broad range of vibrant colors, innovative
                finishes, and durable formulas, Paint Store helps customers achieve
                their desired aesthetic with ease.
              </p>
              <p className="text-[15px] leading-7 text-[#687179]">
                Whether you&apos;re refreshing a single room or painting an entire
                space, it offers solutions that are easy to apply and long-lasting. Our
                paints are equally trusted by professionals and DIYers, standing out
                for a commitment to quality, variety, and customer satisfaction.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. View Our Shade Cards Slider Section */}
      <ShadeCardsSlider shadeCards={shadeCards} />

      {/* 4. OUR PROJECT â€” Masonry Gallery of Recent Works (matches original 6-col masonry) */}
      <section className="bg-[#F2F4F7]/60 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-xl space-y-2">
            <p className="text-[15px] font-semibold uppercase tracking-wider text-[#0054A5]">
              OUR PROJECT
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-black sm:text-[40px] sm:leading-[1.2]">
              Discover our gallery of recent works
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            <div className="overflow-hidden rounded-[10px]">
              <img
                src="/images/gallery/gallery1.webp"
                alt="Recent paint project 1"
                loading="lazy"
                className="h-[300px] w-full rounded-[10px] object-cover lg:h-[376px]"
              />
            </div>

            <div className="flex flex-col gap-4">
              <img
                src="/images/gallery/gallery2.webp"
                alt="Recent paint project 2"
                loading="lazy"
                className="h-[142px] w-full rounded-[10px] object-cover lg:h-[180px]"
              />
              <img
                src="/images/gallery/gallery3.webp"
                alt="Recent paint project 3"
                loading="lazy"
                className="h-[142px] w-full rounded-[10px] object-cover lg:h-[180px]"
              />
            </div>

            <div className="flex flex-col gap-4">
              <img
                src="/images/gallery/gallery4.webp"
                alt="Recent paint project 4"
                loading="lazy"
                className="h-[142px] w-full rounded-[10px] object-cover lg:h-[180px]"
              />
              <img
                src="/images/gallery/gallery5.webp"
                alt="Recent paint project 5"
                loading="lazy"
                className="h-[142px] w-full rounded-[10px] object-cover lg:h-[180px]"
              />
            </div>

            <div className="flex flex-col gap-4">
              <img
                src="/images/gallery/gallery6.webp"
                alt="Recent paint project 6"
                loading="lazy"
                className="h-[142px] w-full rounded-[10px] object-cover lg:h-[180px]"
              />
              <img
                src="/images/gallery/gallery7.webp"
                alt="Recent paint project 7"
                loading="lazy"
                className="h-[142px] w-full rounded-[10px] object-cover lg:h-[180px]"
              />
            </div>

            <div className="flex flex-col gap-4">
              <img
                src="/images/gallery/gallery2.webp"
                alt="Recent paint project 8"
                loading="lazy"
                className="h-[142px] w-full rounded-[10px] object-cover lg:h-[180px]"
              />
              <img
                src="/images/gallery/gallery3.webp"
                alt="Recent paint project 9"
                loading="lazy"
                className="h-[142px] w-full rounded-[10px] object-cover lg:h-[180px]"
              />
            </div>

            <div className="overflow-hidden rounded-[10px]">
              <img
                src="/images/gallery/gallery8.webp"
                alt="Recent paint project 10"
                loading="lazy"
                className="h-[300px] w-full rounded-[10px] object-cover lg:h-[376px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Most Popular Products Section */}
      <PopularProductsSlider products={products} />

      {/* 6. Testimonial Section */}
      <TestimonialsSlider />
    </div>
  );
}

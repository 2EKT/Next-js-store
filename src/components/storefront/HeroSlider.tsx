"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const SLIDES = [
  {
    image: "/images/hero/main3.webp",
    heading: "Bringing Dreams to Life with Paint",
  },
  {
    image: "/images/hero/main1.webp",
    heading: "Bringing Dreams to Life with Paint",
  },
  {
    image: "/images/hero/main2.webp",
    heading: "Bringing Dreams to Life with Paint",
  },
];

export function HeroSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () =>
    setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const nextSlide = () => setActive((prev) => (prev + 1) % SLIDES.length);

  return (
    <section
      className="relative h-[460px] w-full overflow-hidden bg-[#161921] sm:h-[540px] lg:h-[620px]"
      aria-label="Hero showcase"
    >
      {SLIDES.map((slide, idx) => (
        <div
          key={slide.image}
          className={`absolute inset-0 transition-opacity duration-700 ${
            idx === active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
          }`}
        >
          <img
            src={slide.image}
            alt={`Paint Store Paint Showcase ${idx + 1}`}
            loading={idx === 0 ? "eager" : "lazy"}
            fetchPriority={idx === 0 ? "high" : "low"}
            decoding={idx === 0 ? "sync" : "async"}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
        </div>
      ))}

      {/* Slide Content */}
      <div className="relative z-20 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-xl pt-6 sm:pt-10">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-[54px] lg:leading-[1.12]">
            {SLIDES[active].heading}
          </h1>
        </div>

        {/* Signature Paint Store theme-btn style3 CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
          <Link
            href="/shop"
            className="group inline-flex items-center gap-4 rounded-[5px] bg-[#0054A5] px-6 py-4 text-[15px] font-semibold text-white shadow-md transition-colors duration-300 hover:bg-white hover:text-black"
          >
            <span>View Product</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="41"
              height="24"
              viewBox="0 0 41 26"
              fill="none"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              <rect
                width="1"
                height="26"
                className="fill-white transition-colors group-hover:fill-black"
              />
              <path
                d="M40.7071 13.7071C41.0976 13.3166 41.0976 12.6834 40.7071 12.2929L34.3431 5.92893C33.9526 5.53841 33.3195 5.53841 32.9289 5.92893C32.5384 6.31946 32.5384 6.95262 32.9289 7.34315L38.5858 13L32.9289 18.6569C32.5384 19.0474 32.5384 19.6805 32.9289 20.0711C33.3195 20.4616 33.9526 20.4616 34.3431 20.0711L40.7071 13.7071ZM15 14H40V12H15V14Z"
                className="fill-white transition-colors group-hover:fill-black"
              />
            </svg>
          </Link>

          {/* Slider Arrows */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-black/25 text-white backdrop-blur-sm transition-colors hover:border-[#0054A5] hover:bg-[#0054A5]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-black/25 text-white backdrop-blur-sm transition-colors hover:border-[#0054A5] hover:bg-[#0054A5]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Pagination Dots (accessible 28x28 tap target wrapper) */}
      <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActive(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className="flex h-7 min-w-7 items-center justify-center p-1.5"
          >
            <span
              className={`block h-2.5 rounded-full transition-all ${
                idx === active ? "w-8 bg-[#0054A5]" : "w-2.5 bg-white/60 hover:bg-white"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}

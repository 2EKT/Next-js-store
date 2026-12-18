"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { PublicShadeCard } from "@/server/data";

export function ShadeCardsSlider({ shadeCards }: { shadeCards: PublicShadeCard[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByCards = (direction: -1 | 1) => {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({
      left: direction * 340,
      behavior: "smooth",
    });
  };

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-3">
            <h2 className="text-3xl font-bold tracking-tight text-black sm:text-[40px] sm:leading-[1.2]">
              View Our Shade Cards
            </h2>
            <p className="max-w-xl text-[15px] text-[#2B1E16]/80">
              Download Our Shade Cards Instantly — click on any shade card below or{" "}
              <Link href="/shade-cards" className="font-semibold text-[#0054A5] underline">
                view all cards
              </Link>{" "}
              to explore every color palette.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              aria-label="Previous shade cards"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 text-[#2B1E16] transition-colors hover:border-[#0054A5] hover:bg-[#0054A5] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              aria-label="Next shade cards"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 text-[#2B1E16] transition-colors hover:border-[#0054A5] hover:bg-[#0054A5] hover:text-white"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Slider */}
        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {shadeCards.map((shade) => (
            <div
              key={shade.id}
              className="group w-[280px] shrink-0 snap-start rounded-xl border border-slate-200/80 bg-[#F2F4F7] p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[#0054A5]/40 hover:bg-white hover:shadow-lg sm:w-[310px]"
            >
              <h3 className="mb-4 line-clamp-1 text-lg font-bold text-[#000] transition-colors group-hover:text-[#0054A5]">
                <a href={shade.pdfFile} target="_blank" rel="noopener noreferrer">
                  {shade.title}
                </a>
              </h3>

              <div className="mb-5 aspect-[5/4] overflow-hidden rounded-lg bg-white">
                {shade.image && (
                  <img
                    src={shade.image}
                    alt={shade.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
              </div>

              <a
                href={shade.pdfFile}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Download ${shade.title} PDF`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-300 group-hover:translate-x-1"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="15"
                  viewBox="0 0 26 16"
                  fill="none"
                >
                  <path
                    d="M25.7071 8.70711C26.0976 8.31658 26.0976 7.68342 25.7071 7.29289L19.3431 0.928932C18.9526 0.538408 18.3195 0.538408 17.9289 0.928932C17.5384 1.31946 17.5384 1.95262 17.9289 2.34315L23.5858 8L17.9289 13.6569C17.5384 14.0474 17.5384 14.6805 17.9289 15.0711C18.3195 15.4616 18.9526 15.4616 19.3431 15.0711L25.7071 8.70711ZM0 9H25V7H0V9Z"
                    fill="#C7844F"
                  />
                </svg>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

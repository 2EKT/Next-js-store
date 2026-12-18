"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Ayesha Khan",
    role: "Interior Architect, Lahore",
    initials: "AK",
    quote:
      "Paint Store Royal Silk Emulsion gave our residential project an effortless washable satin sheen with zero lingering odor. Coverage per gallon beat our expectations.",
  },
  {
    name: "Bilal Ahmed",
    role: "Commercial Contractor, Islamabad",
    initials: "BA",
    quote:
      "We specify WeatherGuard Exterior for every coastal and high-sun facade. Even after two monsoon seasons, the sandstone finish looks freshly painted.",
  },
  {
    name: "Sana Raza",
    role: "Homeowner, Karachi",
    initials: "SR",
    quote:
      "The Paint Store Paint Calculator helped us buy the exact number of gallons without wasting a single liter, and delivery arrived right on schedule.",
  },
  {
    name: "Usman Tariq",
    role: "Project Manager, Faisalabad",
    initials: "UT",
    quote:
      "Consistent batch color matching from the digital shade cards and responsive customer support make Paint Store our go-to paint partner.",
  },
];

export function TestimonialsSlider() {
  const [page, setPage] = useState(0);
  const totalPages = 2; // 2 cards per desktop page

  const visible = TESTIMONIALS.slice(page * 2, page * 2 + 2);

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[15px] font-semibold uppercase tracking-wider text-[#0054A5]">
              TESTIMONIAL
            </p>
            <h2 className="mt-2 max-w-md text-3xl font-bold tracking-tight text-black sm:text-[40px] sm:leading-[1.2]">
              What People Say About Services
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
              aria-label="Previous testimonials"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 text-[#2B1E16] transition-colors hover:border-[#0054A5] hover:bg-[#0054A5] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => (p + 1) % totalPages)}
              aria-label="Next testimonials"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 text-[#2B1E16] transition-colors hover:border-[#0054A5] hover:bg-[#0054A5] hover:text-white"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {visible.map((t) => (
            <div
              key={t.name}
              className="rounded-[11px] bg-[#F2F4F7] p-7 text-left transition-shadow hover:shadow-md sm:p-8"
            >
              <div className="mb-5 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0054A5] text-base font-bold text-white">
                  {t.initials}
                </div>
                <div>
                  <h3 className="text-base font-bold text-black">{t.name}</h3>
                  <p className="text-sm text-[#687179]">{t.role}</p>
                </div>
              </div>

              <p className="text-[15px] leading-relaxed text-[#687179]">{t.quote}</p>

              <ul className="mt-5 flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <li key={i}>
                    <img
                      src="/images/icons/starIcon.svg"
                      alt="star"
                      className="h-4 w-4"
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

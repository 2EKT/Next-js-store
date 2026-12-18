import Link from "next/link";
import { ChevronRight, Mail, MapPin, Phone } from "lucide-react";

export function StorefrontFooter() {
  return (
    <footer className="relative overflow-hidden bg-white text-[#2B1E16]">
      {/* Signature Paint Store Top Blue Divider */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <hr className="border-t border-[#0054A5]/40" />
      </div>

      {/* Decorative Paint Thumb on large screens (from original footer.blade.php) */}
      <img
        src="/images/icons/footer-thumb.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 right-0 hidden w-44 opacity-90 xl:block"
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {/* Col 1: Brand + Social */}
        <div className="space-y-5">
          <Link href="/" className="inline-block">
            <img
              src="/images/logo/paint-store-logo.png"
              alt="Paint Store"
              className="h-10 w-auto object-contain"
            />
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-[#2B1E16]/80">
            Paint Store brings you architectural-grade interior emulsions,
            weather-resistant exterior coatings, and curated designer shade cards
            trusted across Pakistan.
          </p>
          <div className="flex items-center gap-2.5 pt-2">
            {[
              { label: "Facebook", symbol: "f" },
              { label: "Twitter", symbol: "ð•" },
              { label: "LinkedIn", symbol: "in" },
              { label: "YouTube", symbol: "â–¶" },
            ].map((s) => (
              <a
                key={s.label}
                href="#"
                aria-label={s.label}
                className="flex h-9 w-9 items-center justify-center border border-[#333] text-xs font-bold text-[#333] transition-colors hover:bg-[#333] hover:text-white"
              >
                <span aria-hidden="true">{s.symbol}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Col 2: Explore */}
        <div className="space-y-4 lg:pl-10">
          <h3 className="text-xl font-bold text-[#000]">Explore</h3>
          <ul className="space-y-2.5 text-sm font-medium text-[#2B1E16]">
            {[
              { href: "/about", label: "About Us" },
              { href: "/shop", label: "Shop" },
              { href: "/shade-cards", label: "Shade Cards" },
              { href: "/calculator", label: "Paint Calculator" },
              { href: "/contact", label: "Contact Us" },
              { href: "/admin/login", label: "Admin Portal" },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#0054A5]"
                >
                  <ChevronRight className="h-4 w-4 text-[#0054A5]" />
                  <span>{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3: Get In Touch */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-[#000]">Get In Touch</h3>
          <ul className="space-y-3.5 text-sm text-[#2B1E16]">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0054A5]" />
              <span>Paint Store Industrial Estate, Lahore, Pakistan</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#0054A5]" />
              <a href="tel:+923000000000" className="hover:text-[#0054A5]">
                +92 300 000 0000
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#0054A5]" />
              <a href="mailto:support@paintstore.com" className="hover:text-[#0054A5]">
                support@paintstore.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-slate-200 bg-[#F2F4F7] py-4 text-center text-sm text-[#2B1E16]">
        Â© All Copyright {new Date().getFullYear()} Paint Store
      </div>
    </footer>
  );
}

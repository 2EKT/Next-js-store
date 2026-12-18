"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { PublicShadeCard } from "@/server/data";

interface StorefrontHeaderProps {
  cartCount: number;
  shadeCards: PublicShadeCard[];
}

export function StorefrontHeader({ cartCount, shadeCards }: StorefrontHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 shadow-[0_4px_25px_rgba(0,0,0,0.05)] backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Official Paint Store Logo */}
        <Link href="/" className="flex shrink-0 items-center">
          <img
            src="/images/logo/paint-store-logo.png"
            alt="Paint Store"
            className="h-10 w-auto object-contain sm:h-11"
          />
        </Link>

        {/* Middle: Desktop Navigation matching original order */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          <Link
            href="/"
            className={`px-3.5 py-2 text-[15px] font-semibold transition-colors ${
              isActive("/")
                ? "text-[#0054A5]"
                : "text-[#2B1E16] hover:text-[#0054A5]"
            }`}
          >
            Home
          </Link>

          {/* ShadeCards Dropdown */}
          <div className="group relative">
            <Link
              href="/shade-cards"
              className={`flex items-center gap-1 px-3.5 py-2 text-[15px] font-semibold transition-colors ${
                isActive("/shade-cards")
                  ? "text-[#0054A5]"
                  : "text-[#2B1E16] hover:text-[#0054A5]"
              }`}
            >
              <span>ShadeCards</span>
              <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
            </Link>
            <div className="invisible absolute left-0 top-full z-50 min-w-[230px] translate-y-2 rounded-md border border-slate-100 bg-white py-2 opacity-0 shadow-lg transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <Link
                href="/shade-cards"
                className="block border-b border-slate-100 px-4 py-2 text-sm font-semibold text-[#0054A5] hover:bg-[#F2F4F7]"
              >
                All Shade Cards
              </Link>
              {shadeCards.map((card) => (
                <a
                  key={card.id}
                  href={card.pdfFile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-4 py-2 text-sm font-medium text-[#2B1E16] hover:bg-[#F2F4F7] hover:text-[#0054A5]"
                >
                  {card.title}
                </a>
              ))}
            </div>
          </div>

          <Link
            href="/about"
            className={`px-3.5 py-2 text-[15px] font-semibold transition-colors ${
              isActive("/about")
                ? "text-[#0054A5]"
                : "text-[#2B1E16] hover:text-[#0054A5]"
            }`}
          >
            About Us
          </Link>

          <Link
            href="/calculator"
            className={`px-3.5 py-2 text-[15px] font-semibold transition-colors ${
              isActive("/calculator")
                ? "text-[#0054A5]"
                : "text-[#2B1E16] hover:text-[#0054A5]"
            }`}
          >
            Calculator
          </Link>

          <Link
            href="/shop"
            className={`px-3.5 py-2 text-[15px] font-semibold transition-colors ${
              isActive("/shop")
                ? "text-[#0054A5]"
                : "text-[#2B1E16] hover:text-[#0054A5]"
            }`}
          >
            Shop
          </Link>

          <Link
            href="/contact"
            className={`px-3.5 py-2 text-[15px] font-semibold transition-colors ${
              isActive("/contact")
                ? "text-[#0054A5]"
                : "text-[#2B1E16] hover:text-[#0054A5]"
            }`}
          >
            Contact Us
          </Link>
        </nav>

        {/* Right: Cart Icon + Original 3-Line Hamburger Offcanvas Toggle */}
        <div className="flex items-center gap-4">
          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#2B1E16] transition-colors hover:bg-[#F2F4F7] hover:text-[#0054A5]"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0054A5] px-1 text-[11px] font-bold text-white">
              {cartCount}
            </span>
          </Link>

          {/* Offcanvas Drawer (matches original fixArea sidebar toggle) */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <button
                  type="button"
                  aria-label="Open menu"
                  className="flex h-10 w-10 items-center justify-center rounded-md text-[#2B1E16] transition-colors hover:bg-[#F2F4F7]"
                />
              }
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="28"
                height="20"
                viewBox="0 0 30 21"
                fill="none"
              >
                <line y1="1" x2="20" y2="1" stroke="#2B1E16" strokeWidth="2" />
                <line y1="10.5" x2="30" y2="10.5" stroke="#2B1E16" strokeWidth="2" />
                <line y1="20" x2="20" y2="20" stroke="#2B1E16" strokeWidth="2" />
              </svg>
            </SheetTrigger>

            <SheetContent side="right" className="w-[310px] overflow-y-auto p-0 sm:w-[360px]">
              <SheetHeader className="border-b px-6 py-5 text-left">
                <SheetTitle>
                  <img
                    src="/images/logo/paint-store-logo.png"
                    alt="Paint Store"
                    className="h-9 w-auto object-contain"
                  />
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-col gap-6 px-6 py-6">
                <nav className="flex flex-col gap-1">
                  {[
                    { href: "/", label: "Home" },
                    { href: "/shade-cards", label: "ShadeCards" },
                    { href: "/about", label: "About Us" },
                    { href: "/calculator", label: "Calculator" },
                    { href: "/shop", label: "Shop" },
                    { href: "/cart", label: `Cart (${cartCount})` },
                    { href: "/contact", label: "Contact Us" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`rounded-md px-3 py-2.5 text-[15px] font-semibold transition-colors ${
                        isActive(item.href)
                          ? "bg-[#0054A5]/10 text-[#0054A5]"
                          : "text-[#2B1E16] hover:bg-[#F2F4F7]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>

                <div className="space-y-3 border-t pt-5 text-sm text-[#687179]">
                  <h4 className="font-bold text-[#000]">Contact Info</h4>
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0054A5]" />
                    <span>Paint Store Industrial Estate, Lahore, Pakistan</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#0054A5]" />
                    <span>+92 300 000 0000</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#0054A5]" />
                    <span>support@paintstore.com</span>
                  </p>
                </div>

                <div className="border-t pt-4">
                  <Link
                    href="/admin/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0054A5] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#003E7A]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Panel
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

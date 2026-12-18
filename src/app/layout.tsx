import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Paint Store | Bringing Dreams to Life with Paint",
    template: "%s | Paint Store",
  },
  description:
    "Paint Store - Pakistan's premier paint company offering interior emulsions, weather-shield exterior coatings, shade cards, and a smart paint calculator.",
  icons: {
    icon: "/images/icons/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-white font-sans text-[#687179] antialiased">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}

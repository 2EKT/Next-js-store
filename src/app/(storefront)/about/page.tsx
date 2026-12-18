import Link from "next/link";
import { Award, CheckCircle2, Factory, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = {
  title: "About Paint Store",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            About Paint Store
          </h1>
          <p className="leading-relaxed text-slate-600">
            Paint Store crafts architectural-grade interior emulsions, weather-resistant
            exterior coatings, primers, and decorative textures designed for extreme
            climate durability and effortless washability.
          </p>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {[
              "Low-VOC, lead-free water-based formulations safe for indoor living spaces",
              "Precision color-matching supported by downloadable digital shade cards",
              "High coverage per liter engineered to lower total project cost",
              "Direct nationwide delivery and dedicated commercial contractor support",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2E3092]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2">
            <Link href="/shop">
              <Button className="bg-[#2E3092] hover:bg-[#232578]">
                Explore Our Paints
              </Button>
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border bg-slate-100">
          <img
            src="/images/hero/main1.webp"
            alt="Paint Store painted interior"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {[
          {
            icon: Factory,
            title: "Precision Manufacturing",
            desc: "Batch-tested viscosity, opacity, and washability on every production run.",
          },
          {
            icon: Shield,
            title: "7-Year Weather Shield",
            desc: "UV-blocking exterior acrylic resins resist peeling, chalking, and algae.",
          },
          {
            icon: Award,
            title: "Trusted by Contractors",
            desc: "Preferred across residential homes, offices, and commercial developments.",
          },
        ].map((item) => (
          <Card key={item.title}>
            <CardContent className="space-y-2 p-6">
              <item.icon className="h-7 w-7 text-[#2E3092]" />
              <h2 className="text-lg font-semibold text-slate-900">{item.title}</h2>
              <p className="text-sm text-slate-600">{item.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

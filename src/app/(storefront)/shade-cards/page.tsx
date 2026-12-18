import { Download, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getShadeCards } from "@/server/data";

export const metadata = {
  title: "Shade Cards",
};

export default async function ShadeCardsPage() {
  const { data: shadeCards } = await getShadeCards();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Official Paint Store Shade Cards
        </h1>
        <p className="text-sm text-slate-600">
          Explore our curated color palettes and download high-resolution PDF shade
          cards for interior, exterior, wood, and decorative finishes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shadeCards.map((card) => (
          <Card key={card.id} className="flex flex-col overflow-hidden">
            <div className="aspect-[16/10] overflow-hidden bg-slate-100">
              {card.image ? (
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-400">
                  <FileText className="h-10 w-10" />
                </div>
              )}
            </div>
            <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
              <div className="space-y-1.5">
                <h2 className="text-lg font-semibold text-slate-900">{card.title}</h2>
                {card.description && (
                  <p className="text-sm text-slate-600">{card.description}</p>
                )}
              </div>
              <a
                href={card.pdfFile}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button className="w-full gap-2 bg-[#2E3092] hover:bg-[#232578]">
                  <Download className="h-4 w-4" />
                  View / Download PDF
                </Button>
              </a>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

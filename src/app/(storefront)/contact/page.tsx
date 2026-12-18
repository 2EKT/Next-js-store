import { Mail, MapPin, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ContactFormClient } from "@/components/storefront/ContactFormClient";

export const metadata = {
  title: "Contact Us",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Contact Paint Store
        </h1>
        <p className="text-sm text-slate-600">
          Need help picking a shade, estimating bulk drums for a commercial project, or
          becoming a dealer? Reach out to our team.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4">
          <Card>
            <CardContent className="flex items-start gap-3 p-5">
              <MapPin className="mt-0.5 h-5 w-5 text-[#2E3092]" />
              <div>
                <h2 className="font-semibold text-slate-900">Head Office</h2>
                <p className="text-sm text-slate-600">
                  Paint Store Industrial Estate, Lahore, Pakistan
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-start gap-3 p-5">
              <Phone className="mt-0.5 h-5 w-5 text-[#2E3092]" />
              <div>
                <h2 className="font-semibold text-slate-900">Phone</h2>
                <p className="text-sm text-slate-600">+92 300 000 0000</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-start gap-3 p-5">
              <Mail className="mt-0.5 h-5 w-5 text-[#2E3092]" />
              <div>
                <h2 className="font-semibold text-slate-900">Email</h2>
                <p className="text-sm text-slate-600">support@paintstore.com</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <ContactFormClient />
        </div>
      </div>
    </div>
  );
}

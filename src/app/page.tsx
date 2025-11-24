import { Building2, ClipboardCheck, CreditCard } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { Card, CardContent } from "@/components/ui/card";

const highlights = [
  {
    icon: Building2,
    title: "Portfolio-aware operations",
    description:
      "Distribute flagship residences and penthouse floors with the same rigor as a front office team.",
  },
  {
    icon: ClipboardCheck,
    title: "Dual workflows",
    description:
      "Admins orchestrate inventory and pricing; residents see a curated list and confirm bookings in seconds.",
  },
  {
    icon: CreditCard,
    title: "Frictionless onboarding",
    description:
      "Google or credential-based login immediately provisions each persona—no IT requests or manual setup.",
  },
];

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) {
    redirect(session.user.role === "admin" ? "/admin" : "/dashboard");
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-16 px-6 py-16 lg:flex-row lg:gap-24">
        <section className="flex-1 space-y-10">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.45em] text-neutral-500">
              EstateFlow
            </p>
            <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
              Concierge-grade login for modern real estate portfolios.
          </h1>
            <p className="max-w-2xl text-base text-neutral-600">
              Publish curated listings, approve bookings, and keep residents aligned—all within a
              minimalist workspace crafted for high-touch assets.
          </p>
        </div>
          <Card className="border-neutral-200 bg-white shadow-sm">
            <CardContent className="space-y-8 p-6">
              {highlights.map((item) => (
                <div key={item.title} className="flex gap-4">
                  <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
                    <item.icon className="h-5 w-5 text-neutral-900" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold">{item.title}</p>
                    <p className="text-sm text-neutral-600">{item.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Residences online", value: "120+", helper: "Managed from one hub" },
              { label: "Resident CSAT", value: "4.8/5", helper: "Concierge-level touchpoints" },
              { label: "Approvals per week", value: "68", helper: "Automated and auditable" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-neutral-200 bg-white/80 p-4 text-sm"
              >
                <p className="text-2xl font-semibold text-neutral-900">{stat.value}</p>
                <p className="text-xs uppercase tracking-wide text-neutral-500">
                  {stat.label}
                </p>
                <p className="text-xs text-neutral-500">{stat.helper}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="flex w-full max-w-md flex-none justify-center">
          <LoginForm />
        </section>
        </div>
    </div>
  );
}

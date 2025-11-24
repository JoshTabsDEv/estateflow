import { BookingList } from "@/components/booking-list";
import { PropertyCatalog } from "@/components/property-catalog";
import { SignOutButton } from "@/components/sign-out-button";
import { Badge } from "@/components/ui/badge";
import { authOptions } from "@/lib/auth";
import { listBookings, listProperties } from "@/lib/data";
import { ensureDatabase } from "@/lib/schema";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/");
  }

  await ensureDatabase();
  const [properties, bookings] = await Promise.all([
    listProperties(),
    listBookings({ userId: Number(session.user.id) }),
  ]);

  if (session.user.role === "admin") {
    redirect("/admin");
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-16 pt-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge variant="secondary" className="mb-2">
              Resident workspace
            </Badge>
            <h1 className="text-3xl font-semibold tracking-tight">
              Welcome back, {session.user.name ?? "resident"}
            </h1>
            <p className="text-sm text-muted-foreground">
              Browse curated homes and keep tabs on your bookings.
            </p>
          </div>
          <SignOutButton />
        </div>
        <PropertyCatalog properties={properties} />
        <BookingList bookings={bookings} />
      </div>
    </div>
  );
}


import { BookingList } from "@/components/booking-list";
import { PropertyManager } from "@/components/property-manager";
import { SignOutButton } from "@/components/sign-out-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";
import { listBookings, listProperties } from "@/lib/data";
import { ensureDatabase } from "@/lib/schema";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    redirect("/");
  }

  await ensureDatabase();
  const [properties, bookings] = await Promise.all([
    listProperties(),
    listBookings({}),
  ]);

  const available = properties.filter((property) => property.status === "available").length;
  const booked = properties.length - available;
  const projected = bookings.reduce((total, booking) => total + Number(booking.price ?? 0), 0);

  return (
    <div className="min-h-screen bg-muted/40 pb-16 pt-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant="secondary" className="mb-2">
                Admin workspace
              </Badge>
              <h1 className="text-3xl font-semibold tracking-tight">
                Manage properties & bookings
              </h1>
              <p className="text-sm text-muted-foreground">
                Signed in as {session.user.name ?? "Admin"}
              </p>
            </div>
            <SignOutButton />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                label: "Inventory",
                value: properties.length,
                helper: `${available} available • ${booked} booked`,
              },
              {
                label: "Projected revenue",
                value: `₱${projected.toLocaleString("en-PH")}`,
                helper: "Based on confirmed move-ins",
              },
              {
                label: "Residents active",
                value: bookings.length,
                helper: "Bookings recorded in the last cycle",
              },
            ].map((metric) => (
              <Card key={metric.label}>
                <CardHeader className="pb-2">
                  <CardDescription>{metric.label}</CardDescription>
                  <CardTitle className="text-3xl">{metric.value}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{metric.helper}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.2fr,0.8fr]">
          <PropertyManager properties={properties} />
          <BookingList bookings={bookings} variant="admin" />
        </div>
      </div>
    </div>
  );
}


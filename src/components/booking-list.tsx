import type { BookingRecord } from "@/lib/data";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function BookingList({
  bookings,
  variant = "user",
}: {
  bookings: BookingRecord[];
  variant?: "user" | "admin";
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{variant === "admin" ? "Recent bookings" : "Your bookings"}</CardTitle>
        <CardDescription>
          {variant === "admin"
            ? "Live feed of resident reservations."
            : "View confirmed move-in schedules."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {bookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">No bookings yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>{variant === "admin" ? "Resident" : "Location"}</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">
                    {booking.property_title}
                  </TableCell>
                  <TableCell>
                    {variant === "admin"
                      ? booking.username ?? booking.user_id
                      : booking.property_location}
                  </TableCell>
                  <TableCell>
                    {new Date(booking.booking_date).toLocaleDateString("en-US")}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-emerald-500">
                    ₱{Number(booking.price ?? 0).toLocaleString("en-PH")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}


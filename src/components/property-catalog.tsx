"use client";

import type { PropertyRecord } from "@/lib/data";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";

export function PropertyCatalog({ properties }: { properties: PropertyRecord[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<number | null>(null);
  const [bookingDate, setBookingDate] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    setLoading(true);
    setMessage(null);
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        propertyId: selected,
        bookingDate,
        notes,
      }),
    });
    if (response.ok) {
      setMessage("Booking confirmed!");
      setBookingDate("");
      setNotes("");
      setSelected(null);
      router.refresh();
    } else {
      const data = await response.json();
      setMessage(data.message ?? "Unable to book right now.");
    }
    setLoading(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
      <Card className="h-full">
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Available residences</CardTitle>
            <CardDescription>
              Choose a layout to pre-fill the booking form.
            </CardDescription>
          </div>
          <Badge variant="secondary">{properties.length} listings</Badge>
        </CardHeader>
        <CardContent>
          {properties.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
              No properties available yet. Please check back soon.
            </div>
          ) : (
            <ScrollArea className="max-h-[480px] pr-3">
              <div className="grid gap-4 md:grid-cols-2">
                {properties.map((property) => {
                  const isSelected = selected === property.id;
                  const disabled = property.status === "booked";
                  return (
                    <button
                      key={property.id}
                      disabled={disabled}
                      onClick={() => !disabled && setSelected(property.id)}
                      className={`rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isSelected ? "border-primary shadow-lg" : "border-border"
                      } ${disabled ? "opacity-50" : "hover:border-primary/50"}`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-muted-foreground">
                          {property.location}
                        </p>
                        <Badge variant={property.status === "booked" ? "secondary" : "outline"}>
                          {property.status}
                        </Badge>
                      </div>
                      <h3 className="mt-2 text-lg font-semibold">{property.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {property.description}
                      </p>
                      <p className="mt-3 text-xl font-semibold text-emerald-500">
                        ₱{Number(property.price).toLocaleString("en-PH")}
                      </p>
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Book selected property</CardTitle>
          <CardDescription>
            Capture the move-in date and any onboarding notes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bookingDate">Move-in date</Label>
              <Input
                id="bookingDate"
                type="date"
                value={bookingDate}
                onChange={(event) => setBookingDate(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                placeholder="Anything the concierge team should know?"
              />
            </div>
            {message && (
              <div className="rounded-md border border-muted bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                {message}
              </div>
            )}
            <Button type="submit" disabled={!selected || loading} className="w-full">
              {loading ? "Booking..." : "Confirm booking"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}


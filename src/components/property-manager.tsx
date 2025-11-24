"use client";

import type { PropertyRecord } from "@/lib/data";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PropertyForm } from "./property-form";

export function PropertyManager({ properties }: { properties: PropertyRecord[] }) {
  const router = useRouter();
  const [active, setActive] = useState<PropertyRecord | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    setLoadingId(id);
    const response = await fetch(`/api/properties/${id}`, { method: "DELETE" });
    setLoadingId(null);
    if (response.ok) {
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle>{active ? "Edit listing" : "Add new listing"}</CardTitle>
            <CardDescription>
              {active
                ? "Update copy, pricing or availability."
                : "Publish premium-ready inventory in minutes."}
            </CardDescription>
          </div>
          {active && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActive(null)}
              className="text-muted-foreground"
            >
              Cancel
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <PropertyForm
            key={active ? `edit-${active.id}` : "create"}
            initial={active ?? undefined}
            onSuccess={() => setActive(null)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current listings</CardTitle>
          <CardDescription>
            Monitor availability and take quick actions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {properties.length === 0 && (
            <p className="text-sm text-muted-foreground">No properties yet.</p>
          )}
          {properties.map((property) => (
            <div
              key={property.id}
              className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-muted/30 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{property.title}</p>
                  <Badge variant={property.status === "booked" ? "secondary" : "outline"}>
                    {property.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{property.location}</p>
                <p className="text-sm font-semibold text-emerald-500">
                  ₱{Number(property.price).toLocaleString("en-PH")}
                </p>
              </div>
              <div className="flex gap-2 md:justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActive(property)}
                  className="gap-1"
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(property.id)}
                  disabled={loadingId === property.id}
                  className="gap-1"
                >
                  <Trash2 className="h-4 w-4" />
                  {loadingId === property.id ? "Deleting" : "Delete"}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}


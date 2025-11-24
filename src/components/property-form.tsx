"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface PropertyFormProps {
  initial?: {
    id?: number;
    title: string;
    location: string;
    price: number;
    description?: string | null;
  };
  onSuccess?: () => void;
}

export function PropertyForm({ initial, onSuccess }: PropertyFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    location: initial?.location ?? "",
    price: initial?.price ? String(initial.price) : "",
    description: initial?.description ?? "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const endpoint = initial
      ? `/api/properties/${initial.id}`
      : "/api/properties";

    const method = initial ? "PUT" : "POST";

    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        location: form.location,
        price: Number(form.price),
        description: form.description,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      setMessage(data.message ?? "Something went wrong");
    } else {
      if (initial) {
        setMessage("Listing updated.");
      } else {
        setForm({
          title: "",
          location: "",
          price: "",
          description: "",
        });
        setMessage("Listing added.");
      }
      router.refresh();
      onSuccess?.();
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Premium loft in New York"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder="Manhattan, NY"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="price">Monthly rate (PHP)</Label>
        <Input
          id="price"
          name="price"
          type="number"
          min={0}
          value={form.price}
          onChange={handleChange}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Highlights</Label>
        <Textarea
          id="description"
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={4}
          placeholder="Concise details residents should know..."
        />
      </div>
      {message && (
        <div className="rounded-md border border-muted bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
          {message}
        </div>
      )}
      <Button
        type="submit"
        disabled={loading}
        className="w-full"
      >
        {loading ? "Saving..." : initial ? "Update listing" : "Add listing"}
      </Button>
    </form>
  );
}
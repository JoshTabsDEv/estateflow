import { authOptions } from "@/lib/auth";
import { deleteProperty, updateProperty } from "@/lib/data";
import { ensureDatabase } from "@/lib/schema";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

async function assertAdmin() {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }
  return null;
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const unauthorized = await assertAdmin();
  if (unauthorized) return unauthorized;

  const body = await req.json();
  const { id, title, location, price, description } = body;
  if (!title || !location || !price) {
    return NextResponse.json(
      { message: "Title, location and price are required." },
      { status: 400 },
    );
  }

  const { id: routeId } = await context.params;
  const propertyId = Number(routeId ?? id);
  if (Number.isNaN(propertyId)) {
    return NextResponse.json(
      { message: "A valid property id is required." },
      { status: 400 },
    );
  }

  await ensureDatabase();
  await updateProperty(propertyId, {
    title,
    location,
    price: Number(price),
    description,
  });

  return NextResponse.json({ message: "Updated" });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const unauthorized = await assertAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  const propertyId = Number(id);
  if (Number.isNaN(propertyId)) {
    return NextResponse.json(
      { message: "A valid property id is required." },
      { status: 400 },
    );
  }

  await ensureDatabase();
  await deleteProperty(propertyId);
  return NextResponse.json({ message: "Deleted" });
}


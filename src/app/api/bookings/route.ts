import { authOptions } from "@/lib/auth";
import {
  createBooking,
  createUser,
  getUserByEmail,
  listBookings,
  listProperties,
} from "@/lib/data";
import { ensureDatabase } from "@/lib/schema";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

async function resolveUserId(params: {
  id?: string;
  email?: string | null;
  name?: string | null;
}) {
  if (params.id && !Number.isNaN(Number(params.id))) {
    return Number(params.id);
  }

  if (params.email) {
    const existing = await getUserByEmail(params.email);
    if (existing) {
      return existing.id;
    }
    const created = await createUser({
      email: params.email,
      name: params.name,
      role: "user",
      provider: "google",
    });
    return created?.id;
  }

  return undefined;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await ensureDatabase();

  const userId =
    session.user.role === "user"
      ? await resolveUserId({
          id: session.user.id,
          email: session.user.email,
          name: session.user.name,
        })
      : undefined;

  const bookings = await listBookings({
    userId: userId ?? undefined,
  });

  return NextResponse.json(bookings);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "user") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  const userId = await resolveUserId({
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
  });

  if (!userId) {
    return NextResponse.json(
      { message: "Unable to resolve user profile." },
      { status: 400 },
    );
  }

  await ensureDatabase();
  const body = await req.json();
  const { propertyId, bookingDate, notes } = body;

  if (!propertyId || !bookingDate) {
    return NextResponse.json(
      { message: "Property and booking date are required." },
      { status: 400 },
    );
  }

  const properties = await listProperties();
  const property = properties.find((p) => p.id === Number(propertyId));
  if (!property || property.status === "booked") {
    return NextResponse.json(
      { message: "This property is already booked." },
      { status: 400 },
    );
  }

  await createBooking({
    userId,
    propertyId: Number(propertyId),
    bookingDate,
    notes,
  });

  return NextResponse.json({ message: "Booked" }, { status: 201 });
}


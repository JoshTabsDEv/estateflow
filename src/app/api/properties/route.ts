import { authOptions } from "@/lib/auth";
import {
  createProperty,
  listProperties,
} from "@/lib/data";
import { ensureDatabase } from "@/lib/schema";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET() {
  await ensureDatabase();
  const properties = await listProperties();
  return NextResponse.json(properties);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();
  const { title, location, price, description } = body;
  if (!title || !location || !price) {
    return NextResponse.json(
      { message: "Title, location and price are required." },
      { status: 400 },
    );
  }

  await createProperty({
    title,
    location,
    price: Number(price),
    description,
  });

  return NextResponse.json({ message: "Created" }, { status: 201 });
}


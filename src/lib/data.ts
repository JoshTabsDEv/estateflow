import { query } from "./db";
import { ensureDatabase } from "./schema";

export interface UserRecord {
  id: number;
  name: string | null;
  email: string | null;
  username: string | null;
  role: "admin" | "user";
  provider: string | null;
  password?: string | null;
}

export interface PropertyRecord {
  id: number;
  title: string;
  location: string;
  price: number;
  description: string | null;
  status: "available" | "booked";
  created_at: string;
}

export interface BookingRecord {
  id: number;
  user_id: number;
  property_id: number;
  booking_date: string;
  notes: string | null;
  created_at: string;
  property_title?: string;
  property_location?: string;
  price?: number;
  username?: string;
}

export async function getUserByUsername(username: string) {
  await ensureDatabase();
  const rows = await query<UserRecord[]>(
    "SELECT * FROM users WHERE username = ? LIMIT 1",
    [username],
  );
  console.log("[getUserByUsername]", username, rows.length);
  return rows[0];
}

export async function getUserByEmail(email: string) {
  await ensureDatabase();
  const rows = await query<UserRecord[]>(
    "SELECT * FROM users WHERE email = ? LIMIT 1",
    [email],
  );
  return rows[0];
}

export async function getUserById(id: number) {
  await ensureDatabase();
  const rows = await query<UserRecord[]>(
    "SELECT * FROM users WHERE id = ? LIMIT 1",
    [id],
  );
  return rows[0];
}

export async function createUser(data: {
  name?: string | null;
  email?: string | null;
  username?: string | null;
  password?: string | null;
  role?: "admin" | "user";
  provider?: string;
}) {
  await ensureDatabase();
  await query(
    `
    INSERT INTO users (name, email, username, password, role, provider)
    VALUES (?, ?, ?, ?, ?, ?)
  `,
    [
      data.name ?? null,
      data.email ?? null,
      data.username ?? null,
      data.password ?? null,
      data.role ?? "user",
      data.provider ?? "credentials",
    ],
  );

  if (data.email) {
    return getUserByEmail(data.email);
  }
  if (data.username) {
    return getUserByUsername(data.username);
  }
  return null;
}

type PropertyRow = Omit<PropertyRecord, "price"> & { price: string | number };
type BookingRow = Omit<BookingRecord, "price"> & { price?: string | number };

export async function listProperties() {
  await ensureDatabase();
  const rows = await query<PropertyRow[]>(
    "SELECT * FROM properties ORDER BY created_at DESC",
  );
  return rows.map((row) => ({ ...row, price: Number(row.price) }));
}

export async function createProperty(data: {
  title: string;
  location: string;
  price: number;
  description?: string;
}) {
  await ensureDatabase();
  await query(
    `
    INSERT INTO properties (title, location, price, description)
    VALUES (?, ?, ?, ?)
  `,
    [data.title, data.location, data.price, data.description ?? null],
  );
}

export async function updateProperty(
  id: number,
  data: { title: string; location: string; price: number; description?: string },
) {
  await ensureDatabase();
  await query(
    `
    UPDATE properties
    SET title = ?, location = ?, price = ?, description = ?
    WHERE id = ?
  `,
    [data.title, data.location, data.price, data.description ?? null, id],
  );
}

export async function deleteProperty(id: number) {
  await ensureDatabase();
  await query(`DELETE FROM properties WHERE id = ?`, [id]);
}

export async function listBookings(options: {
  userId?: number;
  includeDetails?: boolean;
}) {
  await ensureDatabase();
  if (options.userId) {
    const rows = await query<BookingRow[]>(
      `
      SELECT b.*, p.title AS property_title, p.location AS property_location, p.price
      FROM bookings b
      INNER JOIN properties p ON b.property_id = p.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `,
      [options.userId],
    );
    return rows.map((row) => ({ ...row, price: Number(row.price ?? 0) }));
  }

  const rows = await query<BookingRow[]>(
    `
    SELECT b.*, p.title AS property_title, p.location AS property_location, p.price, u.username AS username
    FROM bookings b
    INNER JOIN properties p ON b.property_id = p.id
    INNER JOIN users u ON b.user_id = u.id
    ORDER BY b.created_at DESC
  `,
  );
  return rows.map((row) => ({ ...row, price: Number(row.price ?? 0) }));
}

export async function createBooking(data: {
  userId: number;
  propertyId: number;
  bookingDate: string;
  notes?: string;
}) {
  await ensureDatabase();
  await query(
    `
    INSERT INTO bookings (user_id, property_id, booking_date, notes)
    VALUES (?, ?, ?, ?)
  `,
    [data.userId, data.propertyId, data.bookingDate, data.notes ?? null],
  );

  await query(
    `
    UPDATE properties SET status = 'booked'
    WHERE id = ? AND status = 'available'
  `,
    [data.propertyId],
  );
}

export async function markPropertyAvailable(propertyId: number) {
  await ensureDatabase();
  await query(
    `UPDATE properties SET status = 'available' WHERE id = ?`,
    [propertyId],
  );
}


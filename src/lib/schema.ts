import bcrypt from "bcryptjs";
import { query } from "./db";

let initialized = false;

type MysqlError = Error & { code?: string };

async function ensureIndex(statement: string) {
  try {
    await query(statement);
  } catch (error) {
    const err = error as MysqlError;
    if (err.code !== "ER_DUP_KEYNAME") {
      throw err;
    }
  }
}

export async function ensureDatabase() {
  if (initialized) return;

  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255),
      email VARCHAR(255) UNIQUE,
      username VARCHAR(100) UNIQUE,
      password VARCHAR(255),
      role ENUM('admin','user') NOT NULL DEFAULT 'user',
      provider VARCHAR(50) DEFAULT 'credentials',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS properties (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      location VARCHAR(255) NOT NULL,
      price DECIMAL(12,2) NOT NULL,
      description TEXT,
      status ENUM('available','booked') DEFAULT 'available',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await ensureIndex(
    "CREATE INDEX idx_properties_status ON properties (status)",
  );
  await ensureIndex(
    "CREATE INDEX idx_properties_created_at ON properties (created_at)",
  );

  await query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      property_id INT NOT NULL,
      booking_date DATE NOT NULL,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_bookings_property FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await ensureIndex(
    "CREATE INDEX idx_bookings_user ON bookings (user_id)",
  );
  await ensureIndex(
    "CREATE INDEX idx_bookings_property ON bookings (property_id)",
  );
  await ensureIndex(
    "CREATE INDEX idx_bookings_created_at ON bookings (created_at)",
  );

  await ensureAdminAccount();
  initialized = true;
}

async function ensureAdminAccount() {
  const existing = await query<{ id: number }[]>(
    "SELECT id FROM users WHERE username = ? LIMIT 1",
    ["admin"],
  );

  if (existing.length > 0) return;

  const hashed = await bcrypt.hash("admin", 10);

  await query(
    `
    INSERT INTO users (name, email, username, password, role, provider)
    VALUES (?, ?, ?, ?, 'admin', 'credentials')
  `,
    ["Platform Admin", "admin@estate.local", "admin", hashed],
  );
}


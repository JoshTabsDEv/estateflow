import mysql, { RowDataPacket, ResultSetHeader } from "mysql2/promise";

declare global {
  var __mysqlPool: mysql.Pool | undefined;
}

const connectionUri = process.env.DATABASE_URL;

function buildPool() {
  if (connectionUri) {
    const url = new URL(connectionUri);
    const poolOptions: mysql.PoolOptions = {
      host: url.hostname,
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.replace("/", "") || undefined,
      port: Number(url.port || 3306),
      waitForConnections: true,
      connectionLimit: 10,
    };

    if (process.env.MYSQL_SSL?.toLowerCase() === "true") {
      const rejectUnauthorized =
        process.env.MYSQL_SSL_REJECT_UNAUTHORIZED?.toLowerCase() !== "false";

      poolOptions.ssl = { rejectUnauthorized };

      if (!rejectUnauthorized) {
        poolOptions.ssl.rejectUnauthorized = false;
      }

      if (process.env.MYSQL_CA_CERT) {
        const caCert = process.env.MYSQL_CA_CERT.replace(/\\n/g, "\n");
        poolOptions.ssl.ca = caCert;
      }
    }

    return mysql.createPool(poolOptions);
  }

  return mysql.createPool({
    host: process.env.MYSQL_HOST ?? process.env.DB_HOST ?? "localhost",
    user: process.env.MYSQL_USER ?? process.env.DB_USER ?? "root",
    password: process.env.MYSQL_PASSWORD ?? process.env.DB_PASSWORD ?? "",
    database:
      process.env.MYSQL_DATABASE ?? process.env.DB_NAME ?? "real_state_db",
    port: Number(process.env.MYSQL_PORT ?? process.env.DB_PORT ?? 3306),
    waitForConnections: true,
    connectionLimit: 10,
    ssl: process.env.MYSQL_SSL?.toLowerCase() === "true"
      ? {
          rejectUnauthorized:
            process.env.MYSQL_SSL_REJECT_UNAUTHORIZED?.toLowerCase() !==
            "false",
          ca: process.env.MYSQL_CA_CERT
            ? process.env.MYSQL_CA_CERT.replace(/\\n/g, "\n")
            : undefined,
        }
      : undefined,
  });
}

const pool = global.__mysqlPool ?? buildPool();

if (process.env.NODE_ENV !== "production") {
  global.__mysqlPool = pool;
}

export async function queryRows<T = RowDataPacket[]>(
  sql: string,
  values: Array<string | number | null> = [],
) {
  const [rows] = await pool.query<RowDataPacket[]>(sql, values);
  return rows as T;
}

export async function execute(
  sql: string,
  values: Array<string | number | null> = [],
) {
  const [result] = await pool.execute<ResultSetHeader>(sql, values);
  return result;
}

export async function query<T = RowDataPacket[]>(
  sql: string,
  params: Array<string | number | null> = [],
) {
  return queryRows<T>(sql, params);
}

export async function getConnection() {
  return pool.getConnection();
}


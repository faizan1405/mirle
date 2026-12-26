import mysql from "mysql2/promise";

let pool: mysql.Pool | null = null;
let initialized = false;

export function isMysqlConfigured(): boolean {
  return Boolean(
    process.env.MYSQL_HOST &&
      process.env.MYSQL_USER &&
      process.env.MYSQL_PASSWORD &&
      process.env.MYSQL_DATABASE
  );
}

export async function getDbPool(): Promise<mysql.Pool | null> {
  if (!isMysqlConfigured()) return null;

  if (!pool) {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
    });
  }

  if (!initialized) {
    initialized = true;
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS mirle_kv (
          k VARCHAR(64) PRIMARY KEY,
          v LONGTEXT NOT NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
    } catch {
      // ignore init error if permissions restricted
    }
  }

  return pool;
}

export async function dbGetJson<T>(key: string): Promise<T | null> {
  const p = await getDbPool();
  if (!p) return null;
  try {
    const [rows] = await p.query<mysql.RowDataPacket[]>(
      "SELECT v FROM mirle_kv WHERE k = ? LIMIT 1",
      [key]
    );
    if (rows.length > 0 && typeof rows[0].v === "string") {
      return JSON.parse(rows[0].v) as T;
    }
  } catch {
    // fallback
  }
  return null;
}

export async function dbSetJson<T>(key: string, value: T): Promise<boolean> {
  const p = await getDbPool();
  if (!p) return false;
  try {
    const serialized = JSON.stringify(value);
    await p.query(
      "INSERT INTO mirle_kv (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)",
      [key, serialized]
    );
    return true;
  } catch {
    return false;
  }
}

import mysql from 'mysql2/promise';
import { ensureMultiBranchSchema } from './migrate';

// Pool MySQL Connection to Laragon (localhost:3306)
export const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: Number(process.env.MYSQL_PORT) || 3306,
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'iflc_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function queryRaw<T = any>(sql: string, params?: any[]): Promise<T> {
  const [rows] = await pool.execute(sql, params);
  return rows as T;
}

let migrationPromise: Promise<void> | null = null;

export async function query<T = any>(sql: string, params?: any[]): Promise<T> {
  if (!migrationPromise) {
    migrationPromise = ensureMultiBranchSchema(queryRaw);
  }
  await migrationPromise;
  return queryRaw<T>(sql, params);
}

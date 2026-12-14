import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  // Required by most cloud Postgres providers (Neon, Supabase, Render, etc.)
  ssl:
    process.env.NODE_ENV === "production" || process.env.VERCEL
      ? { rejectUnauthorized: false }
      : false,
  // Keep pool size low per serverless instance to prevent "too many clients" errors
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

export async function initDb() {
  await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NUll,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        `);
  await pool.query(`
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'users'
          AND column_name = 'paswword_hash'
      ) AND NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'users'
          AND column_name = 'password_hash'
      ) THEN
        ALTER TABLE users RENAME COLUMN paswword_hash TO password_hash;
      END IF;
    END
    $$;
  `);
  console.log("PostgreSQL users table created successfully");
}

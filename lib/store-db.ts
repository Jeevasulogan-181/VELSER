// Database backend for lib/store.ts, used when DATABASE_URL is set (the live Vercel shop and admin).
// Each JSON "file" becomes one row in velser_store, and uploaded photos live in velser_uploads, so the
// shop and the admin, running as separate Vercel projects, read and write the same data.
//
//   CREATE TABLE velser_store (key text PRIMARY KEY, value jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
//   CREATE TABLE velser_uploads (name text PRIMARY KEY, data bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
import "server-only"
import { AsyncLocalStorage } from "node:async_hooks"
import { Pool, type PoolClient } from "@neondatabase/serverless"

export const usingDatabase = Boolean(process.env.DATABASE_URL)

let pool: Pool | null = null
function getPool() {
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
    // An idle connection the database closes must not crash the server
    pool.on("error", () => undefined)
  }
  return pool
}

// Inside dbExclusive every query runs on the transaction's connection, so reads see the locked state
const transaction = new AsyncLocalStorage<PoolClient>()
function query(text: string, params: unknown[]) {
  return (transaction.getStore() ?? getPool()).query(text, params)
}

export async function dbRead<T>(key: string, fallback: () => T): Promise<T> {
  const found = await query("SELECT value FROM velser_store WHERE key = $1", [key])
  if (found.rows.length) return found.rows[0].value as T
  // First use: seed the row once; if another server seeded it first, read theirs
  await query("INSERT INTO velser_store (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING", [key, JSON.stringify(fallback())])
  const seeded = await query("SELECT value FROM velser_store WHERE key = $1", [key])
  return seeded.rows[0].value as T
}

export async function dbWrite(key: string, value: unknown) {
  await query(
    "INSERT INTO velser_store (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()",
    [key, JSON.stringify(value)],
  )
}

/** Runs fn in a transaction holding one store-wide lock, so read-modify-write steps never overlap. */
export async function dbExclusive<T>(fn: () => Promise<T>): Promise<T> {
  if (transaction.getStore()) return fn()
  const client = await getPool().connect()
  try {
    await client.query("BEGIN")
    await client.query("SELECT pg_advisory_xact_lock(7243001)")
    const result = await transaction.run(client, fn)
    await client.query("COMMIT")
    return result
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined)
    throw err
  } finally {
    client.release()
  }
}

export async function dbSaveUpload(name: string, bytes: Uint8Array) {
  await query("INSERT INTO velser_uploads (name, data) VALUES ($1, $2) ON CONFLICT (name) DO UPDATE SET data = EXCLUDED.data", [name, Buffer.from(bytes)])
}

export async function dbReadUpload(name: string): Promise<Uint8Array | null> {
  const found = await query("SELECT data FROM velser_uploads WHERE name = $1", [name])
  return found.rows.length ? new Uint8Array(found.rows[0].data as Buffer) : null
}

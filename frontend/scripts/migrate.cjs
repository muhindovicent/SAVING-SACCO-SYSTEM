const fs = require('fs')
const path = require('path')
const { Pool } = require('pg')

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) throw new Error('DATABASE_URL is required to run migrations')

const pool = new Pool({
  connectionString: databaseUrl,
  max: 1,
  connectionTimeoutMillis: 10000,
})

const migrationFiles = [
  'init.sql',
  '002_financial_integrity.sql',
]

async function main() {
  const client = await pool.connect()

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)

    await client.query('SELECT pg_advisory_lock(hashtext($1))', ['jenga-wealth-schema-migrations'])

    for (const filename of migrationFiles) {
      const applied = await client.query(
        'SELECT version FROM schema_migrations WHERE version = $1',
        [filename]
      )
      if (applied.rowCount > 0) {
        process.stdout.write(`Skipping already-applied migration: ${filename}\n`)
        continue
      }

      const sqlPath = path.join(__dirname, '../../database/migrations', filename)
      const sql = fs.readFileSync(sqlPath, 'utf8')

      await client.query('BEGIN')
      try {
        await client.query(sql)
        await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [filename])
        await client.query('COMMIT')
        process.stdout.write(`Applied migration: ${filename}\n`)
      } catch (error) {
        await client.query('ROLLBACK').catch(() => {})
        throw new Error(`Migration ${filename} failed: ${error.message}`)
      }
    }
  } finally {
    await client.query('SELECT pg_advisory_unlock(hashtext($1))', ['jenga-wealth-schema-migrations']).catch(() => {})
    client.release()
    await pool.end()
  }
}

main().catch((error) => {
  process.stderr.write(`Database migration failed: ${error.message}\n`)
  process.exitCode = 1
})

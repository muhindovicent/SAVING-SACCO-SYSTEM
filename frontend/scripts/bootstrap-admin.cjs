const { Pool } = require('pg')
const bcrypt = require('bcryptjs')

const databaseUrl = process.env.DATABASE_URL
const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.INITIAL_ADMIN_PASSWORD

if (!databaseUrl) throw new Error('DATABASE_URL is required')
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error('INITIAL_ADMIN_EMAIL must be a valid email address')
}
if (!password || password.length < 14) {
  throw new Error('INITIAL_ADMIN_PASSWORD must contain at least 14 characters')
}

const pool = new Pool({
  connectionString: databaseUrl,
  max: 1,
  connectionTimeoutMillis: 10000,
})

async function main() {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')
    await client.query("SELECT pg_advisory_xact_lock(hashtext('jenga-wealth-initial-admin-bootstrap'))")

    const existingAdmin = await client.query(
      "SELECT id FROM users WHERE role = 'admin' AND is_deleted = false LIMIT 1"
    )
    if (existingAdmin.rowCount > 0) {
      throw new Error('An active administrator already exists; bootstrap is one-time only')
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const result = await client.query(
      "INSERT INTO users (email, password_hash, role, is_active) VALUES ($1, $2, 'admin', true) RETURNING id, email",
      [email, passwordHash]
    )

    await client.query('COMMIT')
    process.stdout.write(`Initial administrator created for ${result.rows[0].email}. Password was not logged.\n`)
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

main().catch((error) => {
  process.stderr.write(`Administrator bootstrap failed: ${error.message}\n`)
  process.exitCode = 1
})

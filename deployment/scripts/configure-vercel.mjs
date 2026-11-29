import { readFile } from 'node:fs/promises'

const token = process.env.VERCEL_TOKEN
if (!token) throw new Error('VERCEL_TOKEN is required')

const config = JSON.parse(
  await readFile(new URL('../vercel-project.json', import.meta.url), 'utf8')
)
const { projectId, teamId, ...settings } = config

const response = await fetch(
  `https://api.vercel.com/v9/projects/${encodeURIComponent(projectId)}?teamId=${encodeURIComponent(teamId)}`,
  {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(settings),
  }
)

const payload = await response.json().catch(() => ({}))
if (!response.ok) {
  throw new Error(`Vercel project configuration failed (${response.status}): ${JSON.stringify(payload)}`)
}

process.stdout.write(
  `Configured Vercel project ${payload.name || projectId}. No deployment was requested.\n`
)

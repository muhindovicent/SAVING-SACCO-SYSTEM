# SAVING-SACCO-SYSTEM deployment audit

Audit target: `main` at `56dd75775708fa0527e03901b9588b28f0639447`.

Working branch: `chore/deployment-readiness`.

## Architecture decision

Keep the existing Next.js 14 application and its API route handlers together on Vercel. Use Render for PostgreSQL only. Do not create a second backend service.

## Confirmed deployment state

- A Vercel project named `saving-sacco-system` already exists and is linked to this GitHub repository.
- The existing Vercel project is on the Hobby team.
- A prior build log shows Vercel building from repository root (`.`) and executing the invalid install command `install default`. The build stopped before dependency installation.
- Preview deployments have been disabled while readiness work is in progress. GitHub branch pushes must not be treated as deployment approval.
- No Render PostgreSQL database exists in the connected Render workspace.
- A Render Blueprint was created with automatic sync disabled. Its initial plan failed with `need_payment_info`; no database resource was provisioned.
- The Render Blueprint requests a `0.1c-256mb` PostgreSQL plan. Confirm current pricing and approve the resource plan before provisioning.

## Critical findings and branch remediation

| Finding | Status |
|---|---|
| Public database documentation contained demo login credentials | Removed from database documentation |
| Initial schema inserted hard-coded demo users and known passwords | Demo user inserts removed; first admin now requires explicit bootstrap |
| Browser login page seeded plaintext demo credentials and sample financial data into local storage | Login seeding removed and demo seeder deleted |
| Production JWT code fell back to `change-me` | Production now requires separate token secrets of at least 32 characters |
| `user_role` omitted `loan_officer` | Added to initial schema and guarded migration |
| `loan_status` omitted `approved` | Added to initial schema and guarded migration |
| `loan_applications.application_no` was missing although API code writes it | Added to initial schema and guarded migration |
| Migration used unsupported `ADD CONSTRAINT IF NOT EXISTS` syntax | Replaced with catalog-guarded PostgreSQL DO block |
| Local Docker database had an implicit weak password fallback | Explicit local password is now required |
| No frontend lockfile | Added a manual GitHub workflow to generate and commit it |
| Test files referenced `NextRequest` without importing it | Explicit imports added to affected test files |
| Jest crypto setup recursively called the replacement global crypto object | Replaced with Node's native Web Crypto implementation |
| ESLint configuration missing | Next.js ESLint config added |

## Unresolved production blockers

1. **Financial transaction consistency:** `checkIdempotency`, `recordIdempotencyResponse`, and `verifySavingsBalance` use the global pool even when the route has opened a transaction on a separate client. In deposit/withdrawal flows, verification can read the old committed balance rather than the transaction's uncommitted changes. Idempotency rows can also be committed independently of the financial transaction. These operations need a shared transaction executor and concurrency-safe idempotency handling.
2. **Journal integrity:** loan disbursement currently treats journal-entry creation as best-effort and can proceed without corresponding journal lines. This needs correction before real financial records are accepted.
3. **Dependency reproducibility:** generate and commit `frontend/package-lock.json`, then run CI.
4. **Runtime verification:** tests, lint, Next.js production build, and PostgreSQL 17 migrations have not yet been executed successfully in CI.
5. **Database connectivity:** Render's external TLS connection string must be configured for Vercel. The internal Render connection string is not reachable from Vercel.
6. **Administrator provisioning:** run the one-time bootstrap only after the production database is provisioned and migrations pass.

## GitHub automation added

- `.github/workflows/generate-lockfile.yml`
- `.github/workflows/ci.yml`
- `.github/workflows/configure-vercel.yml`
- `render.yaml`
- `deployment/vercel-project.json`
- `deployment/scripts/configure-vercel.mjs`
- `frontend/scripts/migrate.cjs`
- `frontend/scripts/bootstrap-admin.cjs`

The Vercel configuration workflow updates project settings only. It does not deploy. The CI workflow is expected to fail its lockfile precondition until the lockfile-generation workflow has been run.

## Release rule

No production deployment, Render Blueprint approval, or administrator bootstrap is permitted until all unresolved production blockers are closed and the CI workflow passes.

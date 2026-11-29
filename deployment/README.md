# Deployment readiness and GitHub-managed infrastructure

## Architecture

- Vercel hosts the existing Next.js application, including its `/api` route handlers.
- Render hosts PostgreSQL only.
- GitHub is the source of truth for application code, database migrations, deployment manifests, and automation workflows.

## Current safety state

- Production deployment has not been requested by the GitHub workflows.
- Vercel preview deployments are disabled while readiness work is in progress.
- The existing Vercel project is linked to this repository. Its previous preview builds failed because the project attempted to build from the repository root and invoked an invalid install command.
- The Vercel settings manifest in `vercel-project.json` defines the intended `frontend/` root, Node.js 20, `npm ci`, and `npm run build`. Apply it only through the manual `Configure Vercel project` GitHub Actions workflow after adding the `VERCEL_TOKEN` repository secret. This workflow updates settings only; it does not deploy.
- The Render Blueprint is configured with automatic sync disabled. The first plan could not be generated because the Render workspace requires payment information. No database was created.
- Do not approve a Render Blueprint sync or run a production deployment until the CI and security gates pass.

## GitHub Actions

### Generate frontend lockfile

Run `Generate frontend lockfile` manually on `chore/deployment-readiness`. It resolves the frontend dependency tree, writes `frontend/package-lock.json`, and commits it to this branch.

### Continuous Integration

The CI workflow runs frontend lint, tests, build, and PostgreSQL 17 migration checks. It requires the committed lockfile.

### Configure Vercel project

Add `VERCEL_TOKEN` as a GitHub Actions repository secret, then run `Configure Vercel project` on this branch. The script reads `vercel-project.json` and updates the existing Vercel project through its REST API. It does not create a deployment.

## Render database

The current Blueprint requests a paid `0.1c-256mb` PostgreSQL plan in Singapore with connection pooling. Render currently lists this compute tier at USD $6/month, excluding any additional storage. The plan is intentionally not approved or provisioned yet. Confirm the plan and payment method before applying the Blueprint.

Vercel runs outside Render's private network. The application must therefore use Render's external PostgreSQL connection URL with TLS enabled, not the internal-only connection string. The external URL must be injected into Vercel as the server-side `DATABASE_URL` environment variable; never commit it to this repository.

## Production gates

1. Generate and commit the lockfile.
2. Pass frontend lint, unit tests, and production build.
3. Pass the PostgreSQL 17 initial-schema and repeatable-migration checks.
4. Complete the remaining authentication, authorization, financial transaction, and data-integrity review.
5. Confirm Render database plan and approve the Blueprint resource plan.
6. Apply migrations and bootstrap the first administrator using protected GitHub secrets.
7. Configure Vercel production environment variables through automation.
8. Only then enable and run the production deployment workflow.

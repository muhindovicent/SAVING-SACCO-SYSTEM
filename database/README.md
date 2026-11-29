# Jenga Wealth Database

PostgreSQL 17 database for the Jenga Wealth SACCO management system.

## Contents

- `docker-compose.yml` — local development services
- `migrations/init.sql` — initial PostgreSQL schema
- `migrations/002_financial_integrity.sql` — financial integrity constraints and idempotency support

## Local development

1. Copy the root `.env.example` to a local `.env` file.
2. Set a unique local PostgreSQL password.
3. Start the database with `docker compose -f database/docker-compose.yml up -d postgres`.
4. Apply the SQL migrations in order.

## Production provisioning

Production databases must be provisioned through the reviewed Render Blueprint and GitHub-controlled workflow. Do not use demo credentials or seed production with sample members, balances, or loans.

The first administrator must be created through the protected, one-time administrator bootstrap procedure. Never commit administrator passwords, password hashes, database URLs, or provider tokens.

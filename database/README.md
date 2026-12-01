# Jenga Wealth Database

PostgreSQL 17 database configuration and schema for the Jenga Wealth SACCO management system.

## Contents

- `docker-compose.yml` — PostgreSQL 17, Redis 7 and RabbitMQ 3.13 local services
- `migrations/init.sql` — initial database schema and development seed data
- `migrations/002_financial_integrity.sql` — additional financial-integrity constraints and logic

## Local setup

Run commands from the repository root so Docker Compose can read the root `.env` file:

1. Copy `.env.example` to `.env`.
2. Replace every `CHANGE_ME` placeholder with a unique local value.
3. Start the configured services:

   ```bash
   docker compose -f database/docker-compose.yml up -d
   ```

4. Check service status:

   ```bash
   docker compose -f database/docker-compose.yml ps
   ```

The PostgreSQL service uses a persistent Docker volume. The initial SQL script is mounted into the container's initialization directory and is applied when the data volume is first initialized. Existing volumes are not automatically recreated when the SQL file changes.

## Database configuration

Connection values are supplied through environment variables in the root `.env` file. Refer to `.env.example` for variable names and placeholders.

Never commit real passwords, tokens, signing secrets or production connection strings. Do not use default or example credentials outside isolated local development.

## Schema areas

The initial schema covers core SACCO domains, including members, savings, loans, shares, contributions, payments, penalties, accounting, governance, notifications, documents, audit records and settings.

Review the migration files before applying them to any database containing data. Use a disposable database for development and testing.

## Security note

Use synthetic data only until the application and database have passed a documented security and financial-integrity review. Restrict database ports to trusted local interfaces in any deployment configuration, rotate any credential that may have been exposed, and verify backup restoration before handling real records.

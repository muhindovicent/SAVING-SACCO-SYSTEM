# Jenga Wealth — SACCO Management System

Jenga Wealth is a software project for managing savings and loan operations for a Savings and Credit Cooperative (SACCO). The repository contains a Next.js application, API routes, PostgreSQL schema and database infrastructure configuration.

## Project status

**Development project — deployment and production readiness have not been verified.**

Do not use this repository with real member or financial data until authentication, authorization, financial controls, backups, operational monitoring and deployment security have been independently reviewed.

## Current technology

| Area | Technologies present in the repository |
|---|---|
| Web application | Next.js 14, React 18, TypeScript |
| Styling | Tailwind CSS |
| API | Next.js App Router API routes |
| Database | PostgreSQL 17, `pg` client |
| Data services configured for local development | Redis 7 and RabbitMQ 3.13 in Docker Compose |
| Validation and security libraries | Zod, bcryptjs, jsonwebtoken |
| Tests | Jest and Testing Library |

Redis and RabbitMQ are defined in the local Compose configuration. Their use in application workflows should be confirmed before treating them as active application dependencies.

## Main application areas

The current source tree includes role-oriented workspaces and workflows for:

- **Members:** savings, shares, loan applications, payments, notifications and profile management
- **Treasurers:** contributions, collections, approvals, reports and dashboard
- **Loan officers:** applications, active loans, reports and dashboard
- **Administrators:** member management, savings, loans, reports, governance and settings

The API and library code also include authentication, role-based access control, financial-integrity logic and validation tests.

## Repository structure

```text
.
├── .env.example
├── database/
│   ├── docker-compose.yml
│   ├── README.md
│   └── migrations/
│       ├── init.sql
│       └── 002_financial_integrity.sql
└── frontend/
    ├── package.json
    └── src/
        ├── app/          # Next.js pages and API routes
        ├── components/
        ├── lib/          # auth, database, RBAC and validation
        ├── services/
        └── store/
```

## Local development prerequisites

- Node.js compatible with the Next.js 14 toolchain
- npm
- Docker Engine with Docker Compose
- PostgreSQL knowledge for schema and migration review

The root `.env.example` contains configuration placeholders. Create local environment files from these templates and replace every placeholder with locally generated values. Never commit `.env`, `.env.local`, database passwords, signing secrets or real member data.

The database setup notes are maintained in [database/README.md](database/README.md). Frontend scripts are defined in [frontend/package.json](frontend/package.json).

## Verification

The frontend package defines Jest tests. Relevant test files cover authentication, role-based access control, savings, loans, idempotency, validation and financial-integrity logic.

Run the checks from the frontend directory after installing dependencies:

```bash
npm install
npm test
npm run build
```

A successful test or build does not by itself establish financial correctness, security certification or production readiness. Review database migrations and test the application against a disposable database before deployment.

## Security and financial-data warning

This is a development codebase. Use synthetic data only. Configure unique local secrets, restrict database network exposure, enforce least-privilege database access, and review authentication, authorization, transaction boundaries, auditability and backup recovery before any real deployment.

Do not reuse sample credentials or default passwords in any environment.

## Roadmap for a portfolio-quality release

- Document the verified local setup and environment variable ownership.
- Add architecture and entity-relationship diagrams.
- Record migration and test results.
- Add screenshots using synthetic data.
- Document financial calculations, rounding rules and transaction invariants.
- Complete a security review before connecting a live SACCO.

---

**Project focus:** make SACCO savings, lending and governance workflows more structured, traceable and secure.

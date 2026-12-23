<p align="center">
  <img src="assets/branding/banner.svg" alt="STROVYN — FULL-STACK WEB PLATFORM" width="100%"/>
</p>

<p align="center">
  <a href="#problem-statement">Problem</a> ·
  <a href="#proposed-solution">Solution</a> ·
  <a href="#core-capabilities">Capabilities</a> ·
  <a href="#system-architecture">Architecture</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#testing--evaluation">Testing</a> ·
  <a href="#security-considerations">Security</a>
</p>

---

**STROVYN** — TypeScript web platform & enquiry architecture for Strovyn Painting Co.


## Problem Statement

Architectural painting services require an interactive colour visualization and reliable enquiry intake without duplicate submissions.

## Proposed Solution

Full-stack TypeScript web platform backed by Supabase schema migrations, idempotency hardening, and automated formatting/validation scripts.

---

## Core Capabilities

- Interactive architectural service pages and colour visualisation
- Supabase-backed enquiry persistence with idempotency safeguards

---

## System Architecture

<p align="center">
  <img src="docs/architecture/system-architecture.svg" alt="STROVYN System Architecture" width="100%"/>
</p>

```mermaid
flowchart LR
  Browser[TypeScript Frontend] --> API[Enquiry Handlers]
  API --> Supa[(Supabase Postgres + RLS)]
```

---

## Technology Stack

TypeScript, React, Supabase, TailwindCSS

---

## Installation

```bash
git clone https://github.com/nayefsiddique-eng/strovyn-.git
cd strovyn- && npm install && npm run dev
```

See [`.env.example`](.env.example) for required environment variables and [`CONTRIBUTING.md`](CONTRIBUTING.md) for development guidelines.

## Testing & Evaluation

- **Formatting & Checks:** `node scripts/test-stro-formatting.mjs` and TypeScript typecheck.

---

## Security Considerations

Configure `SUPABASE_URL` and anon/service keys strictly via `.env.local` (never commit credentials).

See [`SECURITY.md`](SECURITY.md) for vulnerability reporting and disclosure practices.

## Known Limitations

Production Supabase project configuration is managed externally.

## Roadmap

- Automated Playwright smoke checks in CI

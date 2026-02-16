# Claude Code Orchestrator

Build production full-stack apps in hours, not weeks. One spec file in, fully tested backend + frontend out.

This orchestrator uses **Claude Code CLI** to automatically build, test, and fix entire projects from a single specification document. You describe what you want; it builds everything — backend API, frontend React app, tests, Docker, and more.

## Quick Start

```bash
# ONE-CLICK: Generate + Build entire full-stack project
bash orchestrator/automation/start-build.sh "My SaaS App"
```

## What's Inside

```
orchestrator/           # The reusable automation engine
  automation/           # Build scripts, fix loops, project launcher
  specs/                # SPEC.md and CLAUDE.md templates
  generators/           # Project and endpoint scaffold generators
  core/                 # Auth, errors, validation, security, Docker templates
  testing/              # Vitest, Playwright, smoke, regression test templates

projects/               # Generated projects (examples)
  gallery-fotoatelier/  # Full-stack art gallery e-commerce demo
```

## 12-Phase Automated Build

| Phase | What Gets Built |
|-------|----------------|
| 1 | Foundation — Monorepo, Docker, shared types, models |
| 2 | Auth — JWT, refresh tokens, roles, user CRUD |
| 3 | Core Domain — Main business entities from SPEC.md |
| 4 | Secondary Domain — Remaining models, file uploads |
| 5 | Business Flow — Orders, payments, transactions |
| 6 | Search — Filters, sorting, caching, reviews |
| 7 | Admin — Admin API, dashboard, analytics |
| 8 | E2E Tests — Backend end-to-end test suite |
| 9 | Polish — Security audit, performance, docs |
| 10 | Frontend Setup — React + Vite + Tailwind, routing, stores |
| 11 | Frontend Pages — All pages with i18n and dark mode |
| 12 | Integration — Frontend-backend connection, Playwright e2e |

## How It Works

```
Your spec  -->  SPEC.md  -->  Orchestrator  -->  Full-stack app
  (input)      (template)     (12 phases)      (tested & working)
```

Each phase sends a prompt + your SPEC.md to Claude Code CLI, which writes the code, runs tests, and auto-fixes failures in a loop.

See [orchestrator/README.md](orchestrator/README.md) for full documentation.

## Prerequisites

- Node.js 20+
- pnpm 9+
- Claude Code CLI (`npm install -g @anthropic-ai/claude-code`)
- Docker (optional, for DB/cache)
- Git

## License

MIT

# Universal Project Orchestrator

Build production full-stack apps in hours, not weeks. One spec file in, fully tested backend + frontend out.

This orchestrator uses **Claude Code CLI** to automatically build, test, and fix entire projects from a single specification document. You describe what you want; it builds everything — backend API, frontend React app, tests, Docker, and more.

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 20+ | [nodejs.org](https://nodejs.org) |
| pnpm | 9+ | `npm install -g pnpm` |
| Claude Code CLI | latest | `npm install -g @anthropic-ai/claude-code` |
| Docker | latest | [docker.com](https://docker.com) (optional, for DB/cache) |
| Git | any | [git-scm.com](https://git-scm.com) |

Verify everything is ready:

```bash
bash orchestrator/automation/validate-env.sh
```

---

## Quick Start (5 Minutes)

```bash
# ONE-CLICK: Generate + Build entire full-stack project
bash orchestrator/automation/start-build.sh "My SaaS App"
```

Or step by step:

```bash
# 1. Generate a new project
bash orchestrator/automation/start-project.sh "My SaaS App"

# 2. Go to your project
cd projects/my-saas-app

# 3. Fill in SPEC.md (or let Claude do it from a client doc)
claude "Read /path/to/client-requirements.md and fill in SPEC.md with all details"

# 4. Build everything (all 12 phases — backend + frontend)
./orchestrate.sh

# 5. When tests fail (automatic)
./fix-loop.sh
```

That's it. Claude reads your SPEC.md and builds the entire project: models, routes, controllers, services, tests, React frontend, Docker setup, auth system, admin panel, Playwright e2e tests, and more.

---

## How It Works

```
Client document  -->  SPEC.md  -->  Orchestrator  -->  Full-stack app
     (input)        (you fill)     (automated)       (backend + frontend)
```

### The Build Flow

The orchestrator runs 12 phases sequentially. Each phase:

1. Sends a prompt + SPEC.md content to Claude Code CLI
2. Claude creates/modifies files (models, routes, services, tests)
3. After each phase, the build is verified (`pnpm build`)
4. If build fails, the fix loop runs automatically
5. Changes are auto-committed to git

### The 12 Phases

| Phase | Name | What Gets Built |
|-------|------|-----------------|
| **Backend (1-9)** | | |
| 1 | Foundation | Monorepo, Docker, shared types, models, Zod validators |
| 2 | Auth | Register, login, JWT, refresh tokens, roles, user CRUD |
| 3 | Core Domain | Main business entities (from your SPEC.md models) |
| 4 | Secondary Domain | Remaining models, file uploads, storage |
| 5 | Business Flow | Orders, payments, transactions, side effects |
| 6 | Search | Text search, filters, sorting, caching, reviews |
| 7 | Admin | Admin API, dashboard, analytics, audit log |
| 8 | E2E Tests | Backend E2E tests for full user journeys |
| 9 | Polish | Security audit, performance, documentation, final checks |
| **Frontend (10-12)** | | |
| 10 | Frontend Setup | React + Vite + Tailwind, routing, stores, API service, i18n |
| 11 | Frontend Pages | All pages: Home, Shop, Detail, Artists, Exhibitions, Team |
| 12 | Integration | Frontend-backend connection, Playwright e2e tests, Docker |

### The Fix Loop

The key automation. When tests fail, Claude reads the errors and fixes the code:

```
Tests run  -->  FAIL?  -->  Claude reads errors  -->  Fixes code  -->  Tests run  -->  PASS
                  ^                                                        |
                  '----------------- retry (up to 5x) -------------------'
```

---

## Project Structure

### The Orchestrator (permanent, lives in your repo)

```
orchestrator/
  specs/                          # Templates for new projects
    SPEC.template.md              # Full backend spec (models, endpoints, rules)
    CLAUDE.template.md            # Agent instructions (coding rules, patterns)
    CHECKLIST.md                  # 150+ item verification checklist

  automation/                     # All automation scripts
    orchestrate.sh                # Master build script (9 phases)
    fix-loop.sh                   # Test fail --> Claude fix --> retest
    start-project.sh              # One-command project creation
    watch-and-test.sh             # File watcher with auto-test/fix
    validate-env.sh               # Environment checker
    pre-commit.sh                 # Git hook: lint, types, unit tests
    pre-push.sh                   # Git hook: full tests, security scan

  core/                           # Reusable code templates
    auth/                         # JWT middleware + role-based access
    errors/                       # Error classes + global handler
    validation/                   # Zod validation middleware
    response/                     # Consistent response format helpers
    logger/                       # Pino structured logging (with redaction)
    security/                     # Helmet, CORS, rate limiting per endpoint
    database/                     # MongoDB connection with retry + health check
    docker/                       # Docker Compose + multi-stage Dockerfile

  testing/                        # Test configuration templates
    backend/                      # Vitest, setup, factories, custom matchers
    frontend/e2e/                 # Playwright config + base test patterns
    smoke/                        # Quick health check tests
    regression/                   # Snapshot, contract, performance tests

  generators/                     # Scaffold generators
    new-project.sh                # Full project from template
    new-endpoint.sh               # Route + controller + service + tests

  reporting/
    test-report.template.sh       # Generate test report markdown

  examples/
    photogallery-shop/            # Example filled-in spec for reference
```

### Generated Projects (each project is standalone)

```
projects/my-app/
  SPEC.md                         # YOUR spec (filled in)
  CLAUDE.md                       # Agent rules (auto-configured)
  CHECKLIST.md                    # Verification checklist
  orchestrate.sh                  # Build automation (standalone)
  fix-loop.sh                     # Fix automation (standalone)
  watch-and-test.sh               # Dev watcher
  new-endpoint.sh                 # Add new resources
  docker-compose.yml              # MongoDB + Redis + services
  package.json                    # Monorepo root
  turbo.json                      # Build pipeline
  tsconfig.json                   # TypeScript strict
  .env.example                    # Environment variables
  packages/
    shared/                       # Types, validators, utils, error classes
    database/                     # Mongoose models, connection, seeds
    queue/                        # BullMQ queues and workers
  apps/
    api/                          # Main API (Express)
      src/
        middleware/                # Auth, validation, error handling, security
        routes/                   # API routes
        controllers/              # Thin controllers
        services/                 # Business logic
        __tests__/                # Tests with factories + matchers
      Dockerfile                  # Multi-stage build
    admin-api/                    # Admin API (separate app)
    worker/                       # Background job processor
  e2e/                            # Playwright E2E tests
```

---

## All Commands

### Build Commands

```bash
./orchestrate.sh                  # Run all 9 phases
./orchestrate.sh 4                # Start from phase 4 through 9
./orchestrate.sh phase 2          # Run phase 2 only
```

### Test & Fix Commands

```bash
./orchestrate.sh test             # Full test suite (build + unit + integration + e2e)
./orchestrate.sh smoke            # Quick health checks (API responding, DB connected)
./orchestrate.sh fix              # Auto-fix test failures with Claude
./orchestrate.sh check            # Verify project against 150+ item checklist
./fix-loop.sh                     # Dedicated fix loop
./fix-loop.sh --backend           # Fix backend tests only
./fix-loop.sh --frontend          # Fix frontend tests only
./fix-loop.sh --file path/test.ts # Fix specific test file
./fix-loop.sh --max 10            # Try up to 10 times
```

### Dev Commands

```bash
./watch-and-test.sh               # Watch files, auto-run tests on change
./watch-and-test.sh --fix         # Watch + auto-fix failures with Claude
```

### Info Commands

```bash
./orchestrate.sh status           # Show which phases are completed
./orchestrate.sh logs             # View recent build logs
./orchestrate.sh logs fix         # View fix-loop logs only
./orchestrate.sh help             # Show all available commands
```

### Generator Commands

```bash
# Create new project (run from workspace root)
bash orchestrator/automation/start-project.sh "Project Name"
bash orchestrator/automation/start-project.sh "Project Name" /path/to/requirements.md

# Add new endpoint to existing project (run from project dir)
bash new-endpoint.sh product      # Creates routes, controller, service, tests, factory
```

### Environment & Hooks

```bash
# Validate environment before building
bash orchestrator/automation/validate-env.sh

# Install git hooks (in your project directory)
cp pre-commit.sh .git/hooks/pre-commit
cp pre-push.sh .git/hooks/pre-push
chmod +x .git/hooks/pre-commit .git/hooks/pre-push

# Generate test report
bash test-report.sh
```

---

## Workflow: Client to Production

### 1. Client Meeting

You talk to a client. You have requirements — a document, notes, chat transcript, whatever.

### 2. Create Project

```bash
bash orchestrator/automation/start-project.sh "PhotoGallery Shop" /path/to/client-doc.md
```

This generates the full scaffold AND sends the client doc to Claude to fill in SPEC.md automatically.

### 3. Review SPEC.md

Open `projects/photogallery-shop/SPEC.md`. Verify Claude captured:
- All data models with correct fields and types
- All API endpoints with auth requirements
- All business rules and flows
- Validation rules

Edit anything that's wrong or missing.

### 4. Build

```bash
cd projects/photogallery-shop
./orchestrate.sh
```

Go get coffee. Claude builds all 9 phases, runs tests, auto-fixes failures, auto-commits between phases.

### 5. Review & Fix

```bash
./orchestrate.sh status      # See what's done
./orchestrate.sh check       # Run the full checklist
./fix-loop.sh                # Fix remaining issues
```

### 6. Ship

```bash
docker compose up -d          # Start services
./orchestrate.sh smoke        # Verify everything works
git push                      # pre-push hook runs full test suite
```

---

## What Gets Built Per Project

Every generated project includes:

**Architecture:**
- TypeScript strict mode (no `any`, no `@ts-ignore`)
- Monorepo with Turborepo + pnpm workspaces
- Service layer pattern: Route -> Validate -> Auth -> Controller -> Service -> Model
- Consistent JSON response format (`{ success, data, meta, error }`)

**Auth System:**
- JWT access tokens (15min) + refresh tokens (7d, hashed, rotated)
- Register, login, logout, refresh, forgot/reset password, email verification
- Role-based access control (user, admin, superadmin)
- Max 5 concurrent sessions per user

**Security:**
- Helmet, CORS, rate limiting per endpoint type
- Zod validation on every route (body, query, params)
- No sensitive data leaks (passwordHash excluded from responses)
- File upload validation (MIME type + magic bytes)
- Request ID tracking, structured logging with Pino

**Testing:**
- Vitest for unit + integration tests
- Playwright for E2E tests
- MongoDB Memory Server for isolated test DB
- Test factories for data generation
- Custom matchers (assertSuccessResponse, assertPagination, etc.)
- 80%+ coverage enforcement
- Smoke tests for quick health checks
- Regression tests for API snapshots

**Docker:**
- MongoDB 7, Redis 7, all app services
- Multi-stage Dockerfile builds
- Health checks on every service
- docker-compose for local dev

**Git Hooks:**
- pre-commit: TypeScript check, lint, unit tests, forbidden pattern scan
- pre-push: Full build, all tests, coverage check, secret leak scan

---

## Architecture Decisions

**Why monorepo?** Shared types between API, admin API, and worker. One `pnpm install`, one build pipeline, consistent versions.

**Why Express?** Battle-tested, massive ecosystem, easy to understand. The orchestrator adds the structure (middleware stack, error handling, validation) that Express doesn't provide by default.

**Why Vitest over Jest?** Faster, native TypeScript support, compatible with Vite ecosystem, better DX.

**Why Zod?** Runtime validation that generates TypeScript types. Single source of truth for both validation and types.

**Why Claude Code CLI?** Autonomous coding agent that can read specs, write code, run tests, and fix failures in a loop. The orchestrator is the automation layer on top.

---

## Customization

### Adding a New Phase

Edit `orchestrate.sh` and add a new phase function:

```bash
phase_10_custom() {
  run_claude "phase-10-custom" "
PHASE 10: YOUR CUSTOM PHASE

Describe what Claude should build here.
Reference SPEC.md for your specific requirements.
"
}
```

Update `get_phase_name()` and the phase loop range.

### Modifying Templates

All templates are in `orchestrator/core/` and `orchestrator/testing/`. Edit the `.template.ts` files to change what gets scaffolded into new projects.

### Different Database

Replace MongoDB references in:
- `core/database/connection.template.ts`
- `core/docker/docker-compose.template.yml`
- `testing/backend/setup.template.ts`
- Phase prompts in `orchestrate.sh`

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `claude: command not found` | `npm install -g @anthropic-ai/claude-code` |
| `pnpm: command not found` | `npm install -g pnpm` |
| Build fails after phase | `./orchestrate.sh fix` or `./fix-loop.sh` |
| Tests hang | Check MongoDB Memory Server. Kill orphaned node processes. |
| Docker services won't start | `docker compose down -v && docker compose up -d` |
| Port 3000/3001 already in use | Kill the process or change ports in `.env` |
| SPEC.md has placeholders | Fill in all `{{...}}` before running `orchestrate.sh` |
| Fix loop not making progress | Check the logs in `.agent-logs/`, fix manually, then resume |
| Git hooks too slow | Pre-commit runs fast checks only. Pre-push is thorough by design. |
| Windows: scripts fail | Use Git Bash or WSL. Scripts use Unix shell syntax. |

### Checking Logs

```bash
./orchestrate.sh logs              # List all logs
./orchestrate.sh logs phase-3      # Filter to phase 3 logs
./orchestrate.sh logs fix          # Filter to fix loop logs
cat .agent-logs/<filename>         # Read specific log
```

---

## File Reference

| File | Purpose |
|------|---------|
| `specs/SPEC.template.md` | Backend spec template — models, endpoints, rules |
| `specs/CLAUDE.template.md` | Agent instructions — coding rules, architecture |
| `specs/CHECKLIST.md` | 150+ item verification checklist |
| `automation/orchestrate.sh` | Master build script with 9 phases |
| `automation/fix-loop.sh` | Test failure auto-repair |
| `automation/start-project.sh` | One-command project setup |
| `automation/watch-and-test.sh` | File watcher with auto-test |
| `automation/validate-env.sh` | Environment validation |
| `automation/pre-commit.sh` | Git pre-commit hook |
| `automation/pre-push.sh` | Git pre-push hook |
| `generators/new-project.sh` | Full project scaffold generator |
| `generators/new-endpoint.sh` | Single endpoint generator (5 files) |
| `core/auth/` | JWT auth + RBAC middleware |
| `core/errors/` | Error classes + global handler |
| `core/validation/` | Zod validation middleware |
| `core/response/` | Response format helpers |
| `core/logger/` | Pino logger with redaction |
| `core/security/` | Helmet, CORS, rate limiting |
| `core/database/` | MongoDB connection + health check |
| `core/docker/` | Docker Compose + Dockerfile templates |
| `testing/backend/` | Vitest config, setup, factories, matchers |
| `testing/frontend/e2e/` | Playwright config + base tests |
| `testing/smoke/` | Health check tests |
| `testing/regression/` | Snapshot + contract + performance tests |
| `reporting/test-report.template.sh` | Test report generator |
| `HOW-IT-WORKS.md` | Detailed step-by-step guide with examples |

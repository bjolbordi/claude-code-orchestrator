# How The Orchestrator Works — Step by Step

## The Big Picture

```
YOU talk to client → YOU have a document → Claude fills SPEC.md → Orchestrator builds it

That's it.
```

---

## YOUR REAL WORKFLOW (What You Actually Do)

### Situation: Client tells you what they want

You had a conversation. Maybe you have:
- A document (.md, .txt, .pdf, .docx)
- Notes from a meeting
- A list in your head
- A chat transcript

### You run ONE command:

```bash
# If you have a client document file:
bash orchestrator/automation/start-project.sh "PhotoGallery Shop" /path/to/client-requirements.md

# If you don't have a file (you'll tell Claude later):
bash orchestrator/automation/start-project.sh "PhotoGallery Shop"
```

### Then you tell Claude what the client wants:

```bash
cd photogallery-shop

# Option A: Give Claude the client document
claude "Read /path/to/client-doc.md and fill in SPEC.md with all details"

# Option B: Just paste what the client said
claude "Fill SPEC.md for this project:
- Photographers upload and sell digital photos
- Customers browse, search, buy, download
- Admin approves photos, manages orders
- Stripe payments
- Photo watermarking
- License types: personal, commercial, exclusive
- Coupons and reviews"

# Option C: Give Claude your meeting notes
claude "Read /d/dev/meeting-notes.txt and fill in SPEC.md"
```

### Claude fills SPEC.md (models, endpoints, rules — everything). Then:

```bash
./orchestrate.sh
```

### Done. Claude builds the entire project.

---

---

## STEP 1: Generate a New Project

You have a project idea. Run one command:

```bash
cd orchestrator/generators
bash new-project.sh "My Project Name"
```

This creates a full project folder with everything already set up:

```
my-project-name/
├── SPEC.md              ← YOU FILL THIS IN (your models, endpoints, rules)
├── CLAUDE.md            ← Already configured (agent instructions)
├── CHECKLIST.md         ← Already configured (nothing gets missed)
├── orchestrate.sh       ← Build automation
├── fix-loop.sh          ← Bug fix automation
├── docker-compose.yml   ← Database + cache ready
├── package.json         ← Monorepo configured
├── turbo.json           ← Build pipeline configured
├── tsconfig.json        ← TypeScript strict mode
├── .env.example         ← Environment variables template
├── .gitignore           ← Proper ignores
├── packages/
│   ├── shared/src/      ← Types, validators, utils (templates ready)
│   ├── database/src/    ← Models, connection (template ready)
│   └── queue/src/       ← Job queues (template ready)
├── apps/
│   ├── api/src/         ← Main API with middleware already in place:
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts         ← JWT auth ready
│   │   │   ├── validate.middleware.ts     ← Zod validation ready
│   │   │   ├── error-handler.middleware.ts ← Error handling ready
│   │   │   └── security.middleware.ts     ← Rate limits, CORS ready
│   │   └── __tests__/
│   │       ├── setup.ts          ← Test DB ready
│   │       ├── factories/        ← Factory system ready
│   │       └── matchers.ts       ← Custom assertions ready
│   ├── admin-api/src/   ← Admin API scaffold
│   └── worker/src/      ← Background jobs scaffold
└── e2e/                 ← E2E test config ready
```

---

## STEP 2: Fill In SPEC.md (This Is YOUR Job)

Open `SPEC.md`. You'll see a template with placeholders like `{{MODEL_NAME}}`.

Replace them with YOUR project details. Here's a real example:

### Example: Food Delivery App

**Before** (template):
```
## Project Overview
{{PROJECT_DESCRIPTION}}
```

**After** (you fill in):
```
## Project Overview
Food delivery platform backend. Restaurants list menus.
Customers browse, order, and track delivery. Drivers pick up and deliver.
Admin manages everything.
```

**Before** (template):
```
### {{ModelName}}
{
  _id: ObjectId,
  // --- Core fields ---
  // --- Relationships ---
  // --- Status/State ---
  status: '{{status1}}' | '{{status2}}',
}
```

**After** (you fill in):
```
### Restaurant
{
  _id: ObjectId,
  name: string,
  slug: string,
  owner: ObjectId,              // ref: User
  address: { street, city, state, zip, coordinates },
  cuisine: string[],
  rating: number,
  isOpen: boolean,
  hours: { open: string, close: string }[],
  status: 'pending' | 'approved' | 'suspended',
  createdAt: Date,
  updatedAt: Date
}

### MenuItem
{
  _id: ObjectId,
  restaurant: ObjectId,
  name: string,
  description: string,
  price: number,
  category: string,
  image?: string,
  isAvailable: boolean,
}

### Order
{
  _id: ObjectId,
  customer: ObjectId,
  restaurant: ObjectId,
  driver?: ObjectId,
  items: [{ menuItem: ObjectId, quantity: number, price: number }],
  subtotal: number,
  deliveryFee: number,
  total: number,
  status: 'placed' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'delivered' | 'cancelled',
  deliveryAddress: { ... },
}
```

**Same for endpoints:**
```
### Restaurants
GET    /api/v1/restaurants              - List nearby restaurants
GET    /api/v1/restaurants/:slug        - Restaurant details + menu
POST   /api/v1/restaurants              - Create restaurant    [auth: owner]

### Orders
POST   /api/v1/orders                   - Place order          [auth: customer]
GET    /api/v1/orders/:id               - Order details        [auth: owner]
PATCH  /api/v1/orders/:id/status        - Update status        [auth: restaurant/driver]
```

**Same for business rules:**
```
### Order Flow
1. Customer places order → validate items available, calculate total
2. Restaurant confirms → status: confirmed
3. Restaurant prepares → status: preparing
4. Food ready → notify nearby drivers
5. Driver accepts → status: picked_up
6. Driver delivers → status: delivered
7. Payment captured → update restaurant balance
```

### What matters: Be specific about fields, types, statuses, and rules.
### Claude reads SPEC.md and builds exactly what you described.

---

## STEP 3: Build It

```bash
cd my-project-name

# Option A: Build everything automatically (phases 1-9)
./orchestrate.sh

# Option B: Build phase by phase (recommended — you review each phase)
./orchestrate.sh phase 1    # Foundation: monorepo, Docker, models
# review...
./orchestrate.sh phase 2    # Auth: register, login, JWT, roles
# review...
./orchestrate.sh phase 3    # Core: your main models and endpoints
# ... continue
```

### What happens inside each phase:

```
Phase starts
    ↓
Claude reads SPEC.md + CLAUDE.md
    ↓
Claude creates files (models, routes, controllers, services)
    ↓
Claude writes tests for everything it created
    ↓
Claude runs tests
    ↓
Tests pass? → Phase complete, move to next
Tests fail? → Claude fixes and retests
    ↓
Phase logged to .agent-logs/
```

---

## STEP 4: Fix Failures (Automatic)

When tests fail (and they will), the fix loop handles it:

```bash
./fix-loop.sh
```

What it does:

```
┌──────────────────────────────────────────┐
│  1. Runs pnpm test                       │
│  2. Collects all error messages           │
│  3. Sends errors to Claude:              │
│     "These tests fail. Fix the code."    │
│  4. Claude reads test + source code       │
│  5. Claude fixes the source code          │
│  6. Runs pnpm test again                  │
│  7. Still failing? → Back to step 2       │
│  8. All green? → Done!                   │
│                                          │
│  Max 5 attempts. Then asks for your help. │
└──────────────────────────────────────────┘
```

Options:
```bash
./fix-loop.sh                 # Fix everything
./fix-loop.sh --backend       # Backend only
./fix-loop.sh --frontend      # Frontend only
./fix-loop.sh --max 10        # Try up to 10 times
```

---

## STEP 5: Add New Features

Need a new resource/endpoint? Generate the scaffold:

```bash
cd orchestrator/generators
bash new-endpoint.sh product
```

This creates 5 files instantly:

```
routes/product.routes.ts           ← GET, POST, PATCH, DELETE
controllers/product.controller.ts  ← Thin controller (calls service)
services/product.service.ts        ← Business logic (TODO placeholders)
__tests__/integration/product.test.ts  ← Test cases (success + error + auth)
__tests__/factories/product.factory.ts ← Test data factory
```

Then tell Claude to fill in the real logic:

```bash
claude "Read SPEC.md. Implement the product service and model.
Replace all TODO placeholders. Write complete tests. Run pnpm test."
```

---

## STEP 6: Continuous Development

While coding, run watch mode:

```bash
# Auto-run tests when files change
./watch-and-test.sh

# Auto-run tests AND auto-fix failures
./watch-and-test.sh --fix
```

---

## STEP 7: Before Committing

Git hooks catch problems before they reach your repo:

```bash
# Install hooks (one time)
cp orchestrator/automation/pre-commit.sh .git/hooks/pre-commit
cp orchestrator/automation/pre-push.sh .git/hooks/pre-push
chmod +x .git/hooks/pre-commit .git/hooks/pre-push
```

**pre-commit** (fast, runs on every commit):
- TypeScript type check
- Lint check
- Unit tests
- Scans for `any` types, `console.log`, hardcoded secrets, `@ts-ignore`
- Blocks .env files from being committed

**pre-push** (thorough, runs before push):
- Full build
- All tests (unit + integration)
- Coverage check
- Secret leak scan (AWS keys, Stripe keys, etc.)

---

## STEP 8: Verify Completeness

Run the checklist verification:

```bash
./orchestrate.sh check
```

This goes through 150+ items in CHECKLIST.md and reports:

```
[PASS] Auth endpoints — all 8 implemented
[PASS] Validation — Zod on every route
[FAIL] Rate limiting — missing on /api/v1/search
[PASS] Error handling — global handler catches all
[FAIL] Coverage — services at 78% (need 85%)
...
Total: 142/155 passed
Critical: 2 items need fixing
```

---

## All Commands Summary

| Command | When to use | Speed |
|---|---|---|
| `bash new-project.sh "Name"` | Starting a new project | 5 seconds |
| `bash new-endpoint.sh user` | Adding a new resource | 5 seconds |
| `./orchestrate.sh` | Build entire project | 1-4 hours |
| `./orchestrate.sh phase 2` | Build specific phase | 15-45 min |
| `./orchestrate.sh smoke` | Quick health check | 30 seconds |
| `./orchestrate.sh test` | Run all tests | 2-5 min |
| `./orchestrate.sh fix` | Auto-fix test failures | 5-20 min |
| `./orchestrate.sh check` | Verify against checklist | 5-10 min |
| `./fix-loop.sh` | Dedicated bug fixing | 5-20 min |
| `./watch-and-test.sh` | Dev mode (auto-test) | Continuous |
| `./watch-and-test.sh --fix` | Dev mode + auto-fix | Continuous |

---

## Real Example: Building a Booking Platform

```
Day 1, Hour 1:
  bash new-project.sh "Room Booking Platform"
  # Edit SPEC.md: Room, Booking, Property, Review models
  # Define endpoints, validation rules, business flow

Day 1, Hour 2-4:
  ./orchestrate.sh
  # Phases 1-5 build automatically
  # Fix loop handles test failures

Day 1, Hour 5:
  ./orchestrate.sh check
  # 130/155 pass, fix remaining 25 items
  ./fix-loop.sh

Day 1, Hour 6:
  # Working production backend:
  # - Auth system (register, login, JWT, roles)
  # - Room CRUD with validation
  # - Booking flow with availability checks
  # - Payment integration stub
  # - Admin dashboard
  # - 85%+ test coverage
  # - Docker ready
```

---

## Key Principle

```
SPEC.md is the ONLY thing you write per project.
Everything else is automated or reusable.

The more detailed your SPEC.md → the better the result.
Vague spec = vague code.
Detailed spec = production code.
```

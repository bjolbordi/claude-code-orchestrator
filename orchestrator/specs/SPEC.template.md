# {{PROJECT_NAME}} — Full Backend Specification

## Project Overview

{{PROJECT_DESCRIPTION}}

**This is NOT a toy project.** Build it like a real production backend that handles real users, real data, and real money.

---

## Tech Stack (Mandatory)

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ with TypeScript (strict mode) |
| Framework | Express.js with express-async-errors |
| Database | MongoDB 7+ with Mongoose ODM |
| Cache | Redis 7+ |
| File Storage | MinIO (S3-compatible, self-hosted) |
| Authentication | JWT (access + refresh tokens) + bcrypt |
| Validation | Zod schemas (shared between routes and mongoose) |
| Testing | Vitest + Supertest + MongoDB Memory Server |
| E2E | Playwright for API flow tests |
| Queue | BullMQ (Redis-backed) for async jobs |
| Logging | Pino structured logging |
| Docs | Swagger/OpenAPI auto-generated |
| Containerization | Docker + Docker Compose |
| Monorepo | Turborepo with pnpm workspaces |

> **CUSTOMIZE**: Replace/add technologies per project needs.
> Common swaps: PostgreSQL+Prisma instead of MongoDB, Socket.io for realtime, etc.

---

## Monorepo Structure

```
{{PROJECT_SLUG}}/
├── turbo.json
├── pnpm-workspace.yaml
├── docker-compose.yml
├── docker-compose.test.yml
├── .env.example
├── .env.test
├── packages/
│   ├── shared/                    # Shared types, validators, constants, utils
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── types/
│   │       │   └── {{MODEL_NAME}}.types.ts    # ← ONE FILE PER MODEL
│   │       ├── validators/
│   │       │   └── {{MODEL_NAME}}.validator.ts # ← ZOD SCHEMA PER MODEL
│   │       ├── constants/
│   │       │   ├── roles.ts
│   │       │   ├── permissions.ts
│   │       │   └── {{DOMAIN}}-status.ts       # ← STATUS ENUMS PER DOMAIN
│   │       └── utils/
│   │           ├── slug.ts
│   │           ├── pagination.ts
│   │           └── price.ts
│   │
│   ├── database/                  # Models + connection + seeds
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── connection.ts
│   │       ├── models/
│   │       │   └── {{ModelName}}.model.ts     # ← MONGOOSE MODEL PER ENTITY
│   │       ├── seeds/
│   │       │   ├── admin.seed.ts
│   │       │   └── {{domain}}.seed.ts
│   │       └── migrations/
│   │
│   └── queue/                     # Job queues + workers
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── connection.ts
│           ├── queues/
│           │   └── {{job-name}}.queue.ts      # ← ONE QUEUE PER JOB TYPE
│           └── workers/
│               └── {{job-name}}.worker.ts
│
├── apps/
│   ├── api/                       # Main public API
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── vitest.config.ts
│   │   └── src/
│   │       ├── app.ts
│   │       ├── server.ts
│   │       ├── config/
│   │       │   ├── env.ts
│   │       │   ├── cors.ts
│   │       │   └── rate-limit.ts
│   │       ├── middleware/
│   │       │   ├── auth.middleware.ts
│   │       │   ├── validate.middleware.ts
│   │       │   ├── upload.middleware.ts
│   │       │   ├── rate-limit.middleware.ts
│   │       │   ├── error-handler.middleware.ts
│   │       │   ├── request-id.middleware.ts
│   │       │   └── logger.middleware.ts
│   │       ├── routes/
│   │       │   ├── auth.routes.ts             # ← ALWAYS EXISTS
│   │       │   ├── user.routes.ts             # ← ALWAYS EXISTS
│   │       │   └── {{domain}}.routes.ts       # ← ONE PER RESOURCE
│   │       ├── controllers/
│   │       │   └── {{domain}}.controller.ts
│   │       ├── services/
│   │       │   └── {{domain}}.service.ts
│   │       └── __tests__/
│   │           ├── setup.ts
│   │           ├── factories/
│   │           │   └── {{domain}}.factory.ts  # ← TEST DATA FACTORY PER MODEL
│   │           ├── unit/
│   │           │   └── services/
│   │           └── integration/
│   │               └── {{domain}}.test.ts
│   │
│   ├── admin-api/                 # Admin panel API (optional but recommended)
│   │   └── src/
│   │       ├── middleware/
│   │       │   ├── admin-auth.middleware.ts
│   │       │   ├── rbac.middleware.ts
│   │       │   └── audit-log.middleware.ts
│   │       ├── routes/
│   │       ├── controllers/
│   │       └── services/
│   │
│   └── worker/                    # Background job processor
│       └── src/
│           └── index.ts
│
├── e2e/                           # End-to-end API tests
│   ├── playwright.config.ts
│   └── tests/
│       └── {{flow-name}}.spec.ts  # ← ONE PER CRITICAL USER FLOW
│
└── scripts/
    ├── seed.ts
    ├── setup-storage.ts
    └── health-check.ts
```

---

## Data Models

> **INSTRUCTIONS**: Define every model your project needs below.
> Copy this block for each model. Be exhaustive — every field matters.

### User (ALWAYS REQUIRED — copy as-is, then customize)
```typescript
{
  _id: ObjectId,
  email: string,                   // unique, lowercase, trimmed
  passwordHash: string,
  firstName: string,
  lastName: string,
  role: 'customer' | '{{ROLE_2}}' | 'admin' | 'superadmin',
  avatar?: string,
  isEmailVerified: boolean,
  isActive: boolean,
  lastLoginAt?: Date,
  refreshTokens: [{
    token: string,
    expiresAt: Date,
    userAgent: string,
    ip: string
  }],
  preferences: {
    currency: string,
    notifications: {
      email: boolean,
      orderUpdates: boolean,
      promotions: boolean
    }
  },
  createdAt: Date,
  updatedAt: Date
}

// Indexes: email (unique), role, isActive, createdAt
```

### {{ModelName}}
```typescript
// TEMPLATE — repeat for every entity in your system
{
  _id: ObjectId,

  // --- Core fields ---
  // What data does this entity store?

  // --- Relationships ---
  // What other models does it reference?

  // --- Status/State ---
  status: '{{status1}}' | '{{status2}}' | '{{status3}}',

  // --- Stats (denormalized for performance) ---
  stats: {
    // What counters/aggregates do you need?
  },

  createdAt: Date,
  updatedAt: Date
}

// Indexes: {{field1}} (unique), {{field2}}, {{compound: field3 + field4}}
```

---

## API Endpoints

> **INSTRUCTIONS**: List every endpoint. Group by domain/resource.
> Format: `METHOD  /api/v1/path  -  Description  [auth: role]`

### Public API (port 3000)

#### Auth (ALWAYS REQUIRED — copy as-is)
```
POST   /api/v1/auth/register          - Register new account
POST   /api/v1/auth/login             - Login (returns access + refresh tokens)
POST   /api/v1/auth/refresh           - Refresh access token
POST   /api/v1/auth/logout            - Logout (invalidate refresh token)
POST   /api/v1/auth/logout-all        - Logout all sessions
POST   /api/v1/auth/forgot-password   - Send password reset email
POST   /api/v1/auth/reset-password    - Reset password with token
POST   /api/v1/auth/verify-email      - Verify email with token
```

#### Users (ALWAYS REQUIRED — copy as-is)
```
GET    /api/v1/users/me               - Get current user profile       [auth: any]
PATCH  /api/v1/users/me               - Update profile                 [auth: any]
PATCH  /api/v1/users/me/password      - Change password                [auth: any]
DELETE /api/v1/users/me               - Delete account (soft delete)   [auth: any]
```

#### {{Resource}} (YOUR DOMAIN-SPECIFIC ENDPOINTS)
```
GET    /api/v1/{{resources}}                 - List (paginated, filterable)
GET    /api/v1/{{resources}}/:slug           - Get details
POST   /api/v1/{{resources}}                 - Create                  [auth: {{role}}]
PATCH  /api/v1/{{resources}}/:id             - Update                  [auth: owner]
DELETE /api/v1/{{resources}}/:id             - Delete                  [auth: owner]
```

### Admin API (port 3001)

#### Dashboard (ALWAYS REQUIRED)
```
GET    /api/v1/admin/dashboard               - Overview stats
GET    /api/v1/admin/dashboard/revenue       - Revenue chart data
```

#### {{Resource}} Management
```
GET    /api/v1/admin/{{resources}}           - List all (filterable)
GET    /api/v1/admin/{{resources}}/:id       - Details
PATCH  /api/v1/admin/{{resources}}/:id       - Update
DELETE /api/v1/admin/{{resources}}/:id       - Delete
```

#### Audit Log (ALWAYS REQUIRED)
```
GET    /api/v1/admin/audit-logs              - List audit logs (filterable)
GET    /api/v1/admin/audit-logs/:id          - Log details
```

---

## Validation Rules

> **INSTRUCTIONS**: Define Zod schemas for every input.
> Every endpoint MUST have a corresponding schema. No exceptions.

### Pagination (ALWAYS REQUIRED — reuse everywhere)
```typescript
{
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(['newest', 'oldest', '{{sort_option}}']).default('newest'),
}
```

### User Registration (ALWAYS REQUIRED)
```typescript
{
  email: z.string().email().toLowerCase().trim().max(255),
  password: z.string().min(8).max(128)
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[a-z]/, 'Must contain lowercase')
    .regex(/[0-9]/, 'Must contain number')
    .regex(/[^A-Za-z0-9]/, 'Must contain special character'),
  firstName: z.string().trim().min(1).max(50),
  lastName: z.string().trim().min(1).max(50),
}
```

### {{Resource}} Create/Update
```typescript
// Define validation for your domain models
{
  // Every string: trim, min length, max length
  // Every number: min, max, positive where needed
  // Every enum: z.enum([...values])
  // Every ObjectId ref: z.string().regex(/^[a-f\d]{24}$/i)
  // Every array: max length
  // Every optional field: .optional()
}
```

---

## Business Logic Rules

> **INSTRUCTIONS**: Document every business rule.
> These are the rules your services enforce. Be specific.

### {{Flow Name}} (e.g., "Purchase Flow", "Upload Flow")
```
1. Step one — what happens, what's validated
2. Step two — what's calculated, what's created
3. Step three — side effects (emails, notifications, stats updates)
4. Error cases — what can go wrong, how to handle it
```

---

## Security Requirements (ALWAYS REQUIRED — copy as-is)

1. **Rate Limiting**: 100 req/min auth, 1000 req/min general, custom per upload
2. **Input Sanitization**: All strings sanitized, MongoDB injection prevention
3. **File Upload Security**: MIME type + magic bytes validation, size limits
4. **Authentication**: Access tokens 15min, refresh tokens 7d, rotate on use, max 5 sessions
5. **Authorization**: RBAC middleware on every protected route
6. **Headers**: Helmet.js security headers
7. **CORS**: Configurable allowed origins
8. **Audit**: All admin actions logged with before/after state
9. **Data Protection**: Never return passwordHash, refreshTokens, internal secrets

---

## Testing Requirements (ALWAYS REQUIRED)

### What MUST be tested:
- [ ] Every service method (unit)
- [ ] Every API endpoint (integration)
- [ ] Every validator (unit)
- [ ] Every utility function (unit)
- [ ] Auth flow end-to-end (register → verify → login → refresh → logout)
- [ ] Main business flow end-to-end (e.g., browse → cart → order → pay → download)
- [ ] Admin CRUD operations
- [ ] Error cases (invalid input, unauthorized, not found, conflict)
- [ ] Edge cases (concurrent operations, expired tokens, empty results)
- [ ] Rate limiting behavior
- [ ] Search and filtering

### Coverage target: **85%+ for services and validators**

---

## Docker Setup (ALWAYS REQUIRED — customize ports/services)

```yaml
services:
  api:
    build: { context: ., dockerfile: apps/api/Dockerfile }
    ports: ["3000:3000"]
    depends_on:
      mongodb: { condition: service_healthy }
      redis: { condition: service_healthy }
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s

  admin-api:
    build: { context: ., dockerfile: apps/admin-api/Dockerfile }
    ports: ["3001:3001"]
    depends_on:
      mongodb: { condition: service_healthy }
      redis: { condition: service_healthy }
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/health"]
      interval: 30s

  worker:
    build: { context: ., dockerfile: apps/worker/Dockerfile }
    depends_on:
      mongodb: { condition: service_healthy }
      redis: { condition: service_healthy }

  mongodb:
    image: mongo:7
    ports: ["27017:27017"]
    volumes: [mongodb_data:/data/db]
    healthcheck:
      test: echo 'db.runCommand("ping").ok' | mongosh --quiet
      interval: 10s

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    volumes: [redis_data:/data]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s

  # ADD MORE SERVICES AS NEEDED:
  # minio, elasticsearch, rabbitmq, mailhog, etc.

volumes:
  mongodb_data:
  redis_data:
```

---

## Environment Variables (ALWAYS REQUIRED — customize per project)

```env
# Server
NODE_ENV=development
API_PORT=3000
ADMIN_API_PORT=3001

# MongoDB
MONGODB_URI=mongodb://localhost:27017/{{project_slug}}

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=change-me-in-production
JWT_REFRESH_SECRET=change-me-in-production
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# App
APP_NAME={{PROJECT_NAME}}
APP_URL=http://localhost:3000
ADMIN_URL=http://localhost:3001

# ADD PROJECT-SPECIFIC VARS:
# STRIPE_SECRET_KEY=
# SMTP_HOST=
# MINIO_ENDPOINT=
# etc.
```

---

## Acceptance Criteria

> **INSTRUCTIONS**: List every criterion that must pass before the project is done.
> Be specific. These become your final test checklist.

### MUST PASS:
- [ ] All Docker services start and pass health checks
- [ ] User can register, verify email, login, refresh token, logout
- [ ] RBAC works (customer vs admin vs {{role}})
- [ ] All CRUD operations work for every resource
- [ ] Main business flow works end-to-end
- [ ] Admin dashboard shows accurate stats
- [ ] All integration tests pass (>85% coverage)
- [ ] All E2E tests pass
- [ ] Rate limiting works
- [ ] Invalid inputs return proper 400 errors with field-level details
- [ ] Unauthorized access returns 401/403
- [ ] Logs are structured JSON (Pino)
- [ ] Search returns relevant results
- [ ] {{YOUR PROJECT-SPECIFIC CRITERIA}}

---

## Priority Execution Order

1. **Phase 1 — Foundation**: Monorepo, Docker, DB connection, shared package
2. **Phase 2 — Auth & Users**: Registration, login, JWT, RBAC, user CRUD
3. **Phase 3 — {{Core Domain 1}}**: Your main entities
4. **Phase 4 — {{Core Domain 2}}**: Supporting entities
5. **Phase 5 — {{Business Flow}}**: Main business logic (cart, orders, payments, etc.)
6. **Phase 6 — Search & Discovery**: Search, filters, recommendations
7. **Phase 7 — Admin Panel**: Dashboard, analytics, management
8. **Phase 8 — Testing**: Full test suites (unit + integration + e2e)
9. **Phase 9 — Polish**: Security audit, performance, documentation

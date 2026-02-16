# Master Project Checklist — Nothing Gets Skipped

> Run through this checklist at each phase gate and before final delivery.
> Every item must be checked. No exceptions.

---

## 1. PROJECT SETUP

### Monorepo
- [ ] pnpm-workspace.yaml configured
- [ ] turbo.json with build/test/lint pipelines
- [ ] Root package.json with shared devDependencies
- [ ] Root tsconfig.json (base config, strict mode)
- [ ] .gitignore covers: node_modules, dist, .env, .agent-logs, coverage
- [ ] .env.example with ALL required variables (no secrets)
- [ ] .env.test for test environment

### Packages
- [ ] `packages/shared` — types, validators, constants, utils
- [ ] `packages/database` — connection, models, seeds, migrations
- [ ] `packages/queue` — BullMQ connection, queues, workers
- [ ] Each package has its own package.json + tsconfig.json
- [ ] Each package builds with tsup (or tsc)
- [ ] Cross-package imports work (`@project/shared`, `@project/database`)

### Apps
- [ ] `apps/api` — main public-facing API
- [ ] `apps/admin-api` — admin panel API
- [ ] `apps/worker` — background job processor
- [ ] Each app has Dockerfile (multi-stage)
- [ ] Each app has vitest.config.ts

### Docker
- [ ] docker-compose.yml with all services
- [ ] docker-compose.test.yml with isolated test DB
- [ ] MongoDB with health check + volume
- [ ] Redis with health check + volume
- [ ] All custom services have health checks
- [ ] `docker-compose up` starts everything cleanly
- [ ] `docker-compose down -v` cleans everything

---

## 2. AUTHENTICATION & AUTHORIZATION

### Auth Endpoints
- [ ] POST /register — creates account, hashes password, sends verification
- [ ] POST /login — validates credentials, returns access + refresh tokens
- [ ] POST /refresh — rotates refresh token, returns new access token
- [ ] POST /logout — invalidates specific refresh token
- [ ] POST /logout-all — invalidates all sessions
- [ ] POST /forgot-password — sends reset email with token
- [ ] POST /reset-password — validates token, updates password
- [ ] POST /verify-email — marks email as verified

### Token Security
- [ ] Access token: short-lived (15 minutes)
- [ ] Refresh token: longer-lived (7 days), stored hashed in DB
- [ ] Refresh tokens rotated on every use (old one invalidated)
- [ ] Max 5 active sessions per user
- [ ] Tokens contain: userId, role, email (minimal claims)
- [ ] JWT secrets are environment variables (never hardcoded)

### Middleware
- [ ] auth.middleware — verifies JWT, attaches user to `req.user`
- [ ] RBAC middleware — checks user role against required roles
- [ ] Admin routes require admin/superadmin role
- [ ] Owner-only routes check resource ownership

### Tests
- [ ] Register with valid data → success
- [ ] Register with duplicate email → 409 conflict
- [ ] Register with weak password → 400 with details
- [ ] Login with correct credentials → tokens returned
- [ ] Login with wrong password → 401
- [ ] Login with non-existent email → 401 (same error, no enumeration)
- [ ] Access protected route without token → 401
- [ ] Access protected route with expired token → 401
- [ ] Access admin route as customer → 403
- [ ] Refresh with valid token → new access token
- [ ] Refresh with used token → 401 (token reuse detection)
- [ ] Logout → token no longer works
- [ ] Full flow: register → verify → login → access → refresh → logout

---

## 3. DATA MODELS

### For EVERY model, verify:
- [ ] All fields match SPEC.md exactly
- [ ] Correct TypeScript types (no `any`)
- [ ] Indexes defined (unique, compound, text where needed)
- [ ] Timestamps enabled (createdAt, updatedAt)
- [ ] Virtuals defined if needed (id, fullName, etc.)
- [ ] toJSON transform: removes __v, converts _id to id, removes sensitive fields
- [ ] Mongoose validation aligns with Zod validation
- [ ] Pre-save hooks (password hashing, slug generation, etc.)
- [ ] Corresponding Zod schema in `packages/shared`
- [ ] Corresponding TypeScript interface in `packages/shared`
- [ ] Corresponding test factory in `__tests__/factories/`
- [ ] Seed data for development

---

## 4. API ENDPOINTS

### For EVERY endpoint, verify:
- [ ] Route defined in routes file
- [ ] Controller handles request/response only (no business logic)
- [ ] Service contains all business logic
- [ ] Zod validation middleware on request body/query/params
- [ ] Auth middleware (if protected)
- [ ] Role check middleware (if role-restricted)
- [ ] Rate limiting applied
- [ ] Response uses consistent format: `{ success, data, meta, error }`
- [ ] Error responses use correct HTTP status codes
- [ ] Sensitive data excluded from response (passwordHash, tokens, etc.)
- [ ] Pagination for list endpoints (page, limit, sort)
- [ ] Integration test: success case
- [ ] Integration test: validation error (bad input)
- [ ] Integration test: auth error (no token / wrong role)
- [ ] Integration test: not found (invalid ID)
- [ ] Integration test: edge cases specific to this endpoint

---

## 5. VALIDATION

### Global
- [ ] Every endpoint uses Zod validate middleware
- [ ] Request body validated
- [ ] Query parameters validated (with coerce for numbers)
- [ ] Route parameters validated (ObjectId format)
- [ ] Error response includes field-level details
- [ ] No raw user input reaches MongoDB without validation

### Per Schema
- [ ] Strings: trim, min length, max length
- [ ] Emails: .email(), .toLowerCase(), .trim()
- [ ] Passwords: min 8, uppercase, lowercase, number, special char
- [ ] Numbers: positive where needed, min/max
- [ ] Enums: z.enum([...]) with all valid values
- [ ] Arrays: max length, item validation
- [ ] ObjectId refs: regex validation
- [ ] Optional fields: .optional() or .default()
- [ ] Dates: z.coerce.date()

---

## 6. ERROR HANDLING

- [ ] Global error handler middleware (catches all unhandled errors)
- [ ] AppError base class with statusCode, code, message, details
- [ ] NotFoundError (404)
- [ ] UnauthorizedError (401)
- [ ] ForbiddenError (403)
- [ ] ValidationError (400)
- [ ] ConflictError (409)
- [ ] No stack traces in production responses
- [ ] All async route handlers wrapped (express-async-errors)
- [ ] Unhandled promise rejections caught at process level
- [ ] Graceful shutdown on SIGTERM/SIGINT
- [ ] Database disconnection handled gracefully

---

## 7. SECURITY

### Input/Output
- [ ] All inputs validated with Zod
- [ ] XSS prevention (sanitize HTML in user content)
- [ ] MongoDB injection prevention (no string concatenation in queries)
- [ ] No sensitive data in responses
- [ ] No sensitive data in logs
- [ ] No sensitive data in error messages

### Headers & Transport
- [ ] Helmet.js enabled (security headers)
- [ ] CORS configured (specific origins, not wildcard in production)
- [ ] Rate limiting on all endpoints (stricter on auth)
- [ ] Request size limits configured

### Files (if applicable)
- [ ] MIME type validated server-side (don't trust Content-Type)
- [ ] Magic bytes checked
- [ ] File size limit enforced
- [ ] Dangerous file types blocked (.exe, .sh, .bat, etc.)
- [ ] Files stored with random names (not user-provided names)
- [ ] Virus scan integration point (ClamAV)

### Data
- [ ] Passwords hashed with bcrypt (salt rounds >= 12)
- [ ] Sensitive config in environment variables
- [ ] No secrets in code or git history
- [ ] Refresh tokens stored hashed in database
- [ ] User enumeration prevented (same error for wrong email vs wrong password)

---

## 8. TESTING

### Setup
- [ ] vitest.config.ts in each app
- [ ] MongoDB Memory Server for test isolation
- [ ] Test setup file: connect, seed, cleanup
- [ ] Test factories for every model
- [ ] Test helpers: createAuthenticatedUser, makeRequest, etc.

### Unit Tests
- [ ] Every service method: happy path
- [ ] Every service method: at least 2 error/edge cases
- [ ] Every validator: valid input passes
- [ ] Every validator: invalid input with correct field errors
- [ ] Every utility function
- [ ] Price/commission calculations
- [ ] Slug generation (including duplicates)

### Integration Tests
- [ ] Every endpoint: success response
- [ ] Every endpoint: validation error
- [ ] Every endpoint: auth error
- [ ] Every endpoint: not found
- [ ] Main business flow: end-to-end
- [ ] Concurrent operations: race conditions handled
- [ ] Pagination: correct totals, correct page data

### E2E Tests
- [ ] Complete user journey (register → use app → checkout)
- [ ] Admin management workflow
- [ ] Search with filters
- [ ] Multi-user scenarios

### Coverage
- [ ] Services: 85%+
- [ ] Validators: 95%+
- [ ] Controllers: 75%+
- [ ] Overall: 80%+

---

## 9. FRONTEND TESTING (if frontend exists)

### Component Tests
- [ ] Every component renders without crash
- [ ] Every component handles loading state
- [ ] Every component handles error state
- [ ] Every component handles empty state
- [ ] Interactive elements respond to clicks/input
- [ ] Forms validate before submit
- [ ] Forms show field-level errors

### E2E Browser Tests
- [ ] Login flow works
- [ ] Main user journey works
- [ ] Navigation between pages works
- [ ] Responsive: mobile (375px), tablet (768px), desktop (1024px)
- [ ] Keyboard navigation works for critical flows
- [ ] Error pages show correctly (404, 500)

### Visual Regression
- [ ] Screenshot baselines captured for key pages
- [ ] Screenshot comparison runs on changes
- [ ] CSS-only changes don't break functionality

### API Integration
- [ ] Frontend handles API success responses
- [ ] Frontend handles API error responses (400, 401, 403, 404, 500)
- [ ] Frontend handles network timeout
- [ ] Frontend handles offline state
- [ ] Loading spinners show during API calls
- [ ] Stale data refreshes correctly

---

## 10. PERFORMANCE

- [ ] All MongoDB queries use indexes (no collection scans)
- [ ] No N+1 query problems
- [ ] Expensive queries cached in Redis with TTL
- [ ] Images/files processed async via queue
- [ ] List endpoints paginated (never return unbounded results)
- [ ] Database connection pooling configured
- [ ] Lean queries for read-only operations

---

## 11. LOGGING & MONITORING

- [ ] Pino structured JSON logging
- [ ] Request ID on every log entry
- [ ] Request/response logging (method, path, status, duration)
- [ ] Error logging with stack traces (server-side only)
- [ ] No sensitive data in logs (passwords, tokens, credit cards)
- [ ] Health check endpoint: GET /health
- [ ] Health check verifies: server, database, cache, storage

---

## 12. DOCUMENTATION

- [ ] Swagger/OpenAPI auto-generated at /api/docs
- [ ] README.md with: setup instructions, architecture overview, env vars
- [ ] .env.example with all variables documented
- [ ] SPEC.md up to date with actual implementation

---

## 13. DEPLOYMENT READINESS

- [ ] Docker builds succeed
- [ ] Docker Compose starts all services
- [ ] All health checks pass
- [ ] Environment variables documented
- [ ] No hardcoded localhost URLs (use env vars)
- [ ] Graceful shutdown works
- [ ] Database indexes created on startup
- [ ] Seed scripts work for fresh database

---

## PHASE GATE CHECKLIST

> Run this at the end of EVERY phase before moving to the next.

- [ ] `pnpm build` — zero TypeScript errors
- [ ] `pnpm test` — all tests pass
- [ ] `pnpm lint` — zero linting errors
- [ ] New code has tests
- [ ] No `any` types introduced
- [ ] No `console.log` statements
- [ ] No hardcoded secrets
- [ ] Response format is consistent
- [ ] Error handling is complete
- [ ] Git commit with descriptive message

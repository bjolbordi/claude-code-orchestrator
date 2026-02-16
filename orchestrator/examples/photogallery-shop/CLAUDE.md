# CLAUDE.md — PhotoGallery Shop Agent Instructions

## YOU ARE BUILDING A PRODUCTION BACKEND. NOT A TOY.

Read `SPEC.md` first. It is your single source of truth. Every decision must trace back to the spec.

---

## Critical Rules

### 1. Always Follow the Spec
- The monorepo structure in SPEC.md is mandatory. Do not deviate.
- Every model field, every endpoint, every validation rule exists for a reason.
- If something seems missing from the spec, implement it conservatively and note it.

### 2. TypeScript Strict Mode Everywhere
```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturnsBoolean": true,
    "forceConsistentCasingInFileNames": true
  }
}
```
- NO `any` types. Ever. Use `unknown` and narrow.
- NO `@ts-ignore` or `@ts-expect-error`.
- Every function has explicit return types.

### 3. Validation Is Non-Negotiable
- Every route handler MUST use the `validate` middleware with Zod schemas from `@photogallery/shared`.
- Validate request body, query params, and route params.
- Return structured error responses:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      { "field": "email", "message": "Invalid email format" },
      { "field": "password", "message": "Must contain uppercase letter" }
    ]
  }
}
```

### 4. Error Handling Pattern
```typescript
// Use custom error classes
class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: unknown
  ) {
    super(message);
  }
}

class NotFoundError extends AppError {
  constructor(resource: string, id: string) {
    super(404, 'NOT_FOUND', `${resource} with id ${id} not found`);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(401, 'UNAUTHORIZED', message);
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super(403, 'FORBIDDEN', message);
  }
}

class ConflictError extends AppError {
  constructor(message: string) {
    super(409, 'CONFLICT', message);
  }
}
```

### 5. Response Format (Always Consistent)
```typescript
// Success
{
  "success": true,
  "data": { ... },
  "meta": {                    // for paginated responses
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}

// Error
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": { ... }         // optional
  }
}
```

### 6. Service Layer Architecture
```
Route → Validate Middleware → Auth Middleware → Controller → Service → Model
```
- **Controllers**: Only parse request, call service, send response. NO business logic.
- **Services**: ALL business logic lives here. Services call models.
- **Models**: Database queries only. No business logic.
- Controllers never import models directly.

### 7. Testing Requirements
- Write tests AFTER implementing each feature, not all at the end.
- Run `pnpm test` after every file change. If tests break, fix immediately.
- Use factories for test data — never hardcode test objects inline.
- Each test must be independent — no test depends on another test's side effects.
- Use `beforeEach` to clean state.

```bash
# Run tests for specific package
pnpm --filter @photogallery/api test

# Run all tests
pnpm test

# Run with coverage
pnpm test -- --coverage
```

### 8. MongoDB Best Practices
- Always define indexes in the model file.
- Use `lean()` for read-only queries.
- Use `select()` to limit returned fields (never return passwordHash).
- Use `populate()` sparingly — prefer denormalization for frequently accessed data.
- Always use transactions for multi-document writes (orders, payouts).
- Never use `findOne()` without a filter — always query by specific fields.

### 9. Docker
- Every service must have a health check endpoint: `GET /health`
- Health check must verify: server running, MongoDB connected, Redis connected.
- Use multi-stage Dockerfile builds.
- Never copy `node_modules` — install in container.

### 10. Security Checklist (Apply to Every Endpoint)
- [ ] Rate limited
- [ ] Input validated with Zod
- [ ] Authenticated (if required)
- [ ] Authorized (correct role)
- [ ] Response doesn't leak sensitive data (no passwordHash, no internal IDs in errors)
- [ ] File uploads validated (MIME type + magic bytes)
- [ ] MongoDB queries use parameterized values (no string concatenation)

---

## Code Style

### File Naming
- `kebab-case` for files: `photo.service.ts`, `auth.middleware.ts`
- `PascalCase` for classes/interfaces: `PhotoService`, `IUser`
- `camelCase` for functions/variables
- `UPPER_SNAKE` for constants

### Import Order
```typescript
// 1. Node built-ins
import { readFile } from 'fs/promises';

// 2. External packages
import express from 'express';
import { z } from 'zod';

// 3. Internal packages
import { UserValidator } from '@photogallery/shared';
import { UserModel } from '@photogallery/database';

// 4. Local imports
import { AuthService } from '../services/auth.service';
```

### Commit Messages
After each major feature, commit with:
```
feat(scope): description

- Detail 1
- Detail 2
```

---

## Phase Execution Instructions

### Before Starting Any Phase:
1. Read the relevant section of SPEC.md
2. Plan the files you'll create
3. Implement
4. Write tests
5. Run tests — fix until green
6. Run the linter — fix all issues
7. Move to next phase

### Phase 1: Foundation
```bash
# Initialize monorepo
pnpm init
# Create turbo.json, pnpm-workspace.yaml
# Set up packages/shared, packages/database, packages/queue
# Set up apps/api, apps/admin-api, apps/worker
# Create docker-compose.yml
# Verify: docker-compose up → all services healthy
# Verify: pnpm build → no TypeScript errors
```

### Phase 2: Auth & Users
```bash
# Implement in this order:
# 1. User model + validators
# 2. Auth service (register, login, token refresh)
# 3. Auth middleware
# 4. Auth routes + controllers
# 5. User routes (profile CRUD)
# 6. Tests for all of the above
# Verify: register → login → access protected route → refresh → logout
```

### Continue phases as specified in SPEC.md priority order...

---

## When Stuck

1. Read the error message carefully. Most errors tell you exactly what's wrong.
2. Check if the related test is testing the right thing.
3. Check MongoDB connection and model definitions.
4. Check import paths (monorepo aliases can be tricky).
5. If a test is flaky, it's probably a timing issue — add proper waits.
6. Never ignore TypeScript errors. Fix them.

---

## DO NOT

- Do NOT skip validation on any endpoint
- Do NOT use `any` type
- Do NOT hardcode credentials (use environment variables)
- Do NOT return full user objects (always exclude passwordHash, refreshTokens)
- Do NOT use `console.log` — use Pino logger
- Do NOT write business logic in controllers
- Do NOT skip error handling
- Do NOT write tests without assertions
- Do NOT use `var`
- Do NOT leave TODO comments — implement it now or document in SPEC.md

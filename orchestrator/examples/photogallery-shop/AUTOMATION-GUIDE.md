# Automation Guide — How to Use This Agent System

## Your Workflow (What You Actually Do)

```
┌─────────────────────────────────────────────────────────────┐
│  1. You talk to someone about what needs to be built        │
│  2. You write/update SPEC.md with everything discussed      │
│  3. You run one command                                     │
│  4. Claude Code agents build it                             │
│  5. You review the results                                  │
└─────────────────────────────────────────────────────────────┘
```

That's it. Steps 1-2 are human. Steps 3-5 are automated.

---

## Quick Start

```bash
# 1. Clone or create project directory
mkdir photogallery-shop && cd photogallery-shop

# 2. Place these files in root:
#    - SPEC.md       (the full specification)
#    - CLAUDE.md     (agent instructions)
#    - orchestrate.sh (automation script)

# 3. Make orchestrator executable
chmod +x orchestrate.sh

# 4. Run everything
./orchestrate.sh

# Or start from a specific phase (if phase 1-3 are done)
./orchestrate.sh 4
```

---

## Option A: Full Automation (orchestrate.sh)

Best for: Building the entire project from scratch overnight.

```bash
# Run all 9 phases sequentially
./orchestrate.sh

# Each phase:
# 1. Sends a detailed prompt to Claude Code CLI
# 2. Claude reads SPEC.md + CLAUDE.md
# 3. Claude implements, tests, commits
# 4. Logs output to .agent-logs/phaseN.log
# 5. Moves to next phase
```

**Pros**: Hands-off. Start it, go do something else.
**Cons**: If phase 3 fails, phases 4-9 build on broken foundation.

---

## Option B: Phase-by-Phase (Recommended)

Best for: Production work where you want to review each phase.

```bash
# Phase 1: Foundation
claude "Read SPEC.md and CLAUDE.md. Execute Phase 1 only — 
monorepo setup, docker, shared package, database models."

# Review what was built
# Run: docker-compose up, pnpm build

# Phase 2: Auth
claude "Read SPEC.md. Execute Phase 2 — auth system and user management.
All tests must pass before you stop."

# Review, test manually with curl/httpie
# Continue...
```

**Pros**: Catch problems early. Provide feedback between phases.
**Cons**: Requires your attention between phases.

---

## Option C: Multi-Agent Parallel (Advanced)

Best for: Speed when you're confident in the spec.

```bash
# Terminal 1: Backend Agent (main builder)
claude "Read SPEC.md. Build phases 1-5 sequentially. 
After each phase, run tests. Stop if tests fail."

# Terminal 2: Test Agent (watches and tests)
claude "You are the test agent. Watch for new code in apps/ and packages/.
For every new service or route file, write comprehensive tests.
Run tests continuously. Report any failures."

# Terminal 3: Security Agent (audits as code is written)
claude "You are the security auditor. Periodically review:
- All route files for missing validation
- All controllers for auth checks
- All models for sensitive field exposure
Write findings to .agent-logs/security-audit.md"
```

---

## Option D: Doc-Driven (Your Ideal Workflow)

This is what you described — conversation → doc → agents.

### Step 1: Have the conversation
Talk to someone (client, PM, yourself) about what needs to be built.

### Step 2: Create the spec doc
```bash
# Either write SPEC.md manually, or use Claude to help:
claude "I had a conversation about building a photo gallery shop.
Here are my notes: [paste notes]
Generate a comprehensive SPEC.md following this template:
[paste the SPEC.md template structure]"
```

### Step 3: Validate the spec
```bash
claude "Read SPEC.md. Find any:
- Missing endpoints that are referenced but not defined
- Model fields that are used but not in the schema
- Inconsistencies between the API and the models
- Missing validation rules
- Missing test scenarios
Output a list of issues to fix."
```

### Step 4: Execute
```bash
# Option A: All at once
./orchestrate.sh

# Option B: Phase by phase
./orchestrate.sh 1
# review...
./orchestrate.sh 2
# review...
```

### Step 5: Review and iterate
```bash
claude "Read SPEC.md acceptance criteria. 
Test each criterion against the actual code.
Report which criteria pass and which fail.
For failures, fix the code and re-test."
```

---

## Making This Work for ANY Project

The system is 3 files. Adapt them for any backend:

### 1. SPEC.md (Change per project)
```markdown
# Project: [Name]
## Tech Stack
## Monorepo Structure  
## Data Models
## API Endpoints
## Validation Rules
## Business Logic
## Security Requirements
## Testing Requirements
## Docker Setup
## Acceptance Criteria
## Priority Execution Order
```

### 2. CLAUDE.md (Mostly reusable)
- Architecture patterns (controller → service → model)
- Code style rules
- Testing requirements
- Error handling patterns
- Security checklist

### 3. orchestrate.sh (Adapt phases per project)
- Phase definitions match your SPEC.md execution order
- Each phase = one focused Claude session
- Logs everything

---

## Pro Tips

### 1. Keep SPEC.md as Source of Truth
Every time you discuss changes, update SPEC.md first, then tell Claude:
```bash
claude "SPEC.md has been updated. Read the diff and implement the changes.
Run all tests after."
```

### 2. Use Git Between Phases
```bash
# After each successful phase
git add -A && git commit -m "Phase N complete"
# If next phase breaks, you can rollback
git reset --hard HEAD~1
```

### 3. Test Database Isolation
Use docker-compose.test.yml with separate MongoDB instance:
```bash
# Tests never touch your dev data
MONGODB_URI=mongodb://localhost:27018/photogallery_test pnpm test
```

### 4. Monitor Agent Progress
```bash
# In another terminal, watch logs
tail -f .agent-logs/phase*.log

# Check test results
cat .agent-logs/phase5.log | grep -E "(PASS|FAIL|Error)"
```

### 5. Claude Code Flags You Should Know
```bash
# Allow all tools (file creation, bash, web)
claude --allowedTools "Bash,Read,Write,WebFetch"

# Continue from where you left off
claude --continue

# Print mode (non-interactive, good for scripts)
claude --print "your prompt"

# With specific model
claude --model claude-sonnet-4-5-20250514 "your prompt"
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Phase fails mid-way | Check `.agent-logs/phaseN.log`, fix manually or re-run phase |
| Tests fail after phase | Run `claude "Read the test failures and fix them"` |
| Docker services won't start | `docker-compose down -v && docker-compose up` |
| TypeScript errors | `claude "Run pnpm build and fix all TypeScript errors"` |
| Monorepo import issues | Check tsconfig paths and package.json workspace references |
| Agent goes off-track | Stop it, review SPEC.md, restart the specific phase |

---

## Expected Timeline

| Phase | Time Estimate | What's Built |
|-------|--------------|--------------|
| 1. Foundation | 15-30 min | Monorepo, Docker, models, shared code |
| 2. Auth | 20-40 min | Full auth system with tests |
| 3. Categories | 15-25 min | Category CRUD with nesting |
| 4. Photos | 30-60 min | Upload, processing, storage |
| 5. Cart & Orders | 30-60 min | Full commerce flow |
| 6. Search & Reviews | 20-40 min | Search engine, review system |
| 7. Admin & Analytics | 25-45 min | Dashboard, analytics |
| 8. E2E Tests | 20-40 min | Playwright test suite |
| 9. Polish | 15-30 min | Security audit, docs |
| **Total** | **~3-6 hours** | **Production-ready backend** |

Times vary based on Claude Code model and complexity of fixes needed.

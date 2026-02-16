#!/bin/bash
# ============================================================================
# PRE-COMMIT HOOK — Runs before every git commit
# ============================================================================
# Install: cp orchestrator/automation/pre-commit.sh .git/hooks/pre-commit
# Or:      ln -s ../../orchestrator/automation/pre-commit.sh .git/hooks/pre-commit
# ============================================================================

set -eo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}Running pre-commit checks...${NC}"

ERRORS=0

# ============================================================================
# 0. Dependencies check
# ============================================================================
echo -n "  Dependencies installed... "
if [ ! -d "node_modules" ]; then
  echo -e "${RED}FAIL${NC}"
  echo "  Run: pnpm install"
  ERRORS=$((ERRORS + 1))
else
  echo -e "${GREEN}OK${NC}"
fi

# ============================================================================
# 1. TypeScript type check
# ============================================================================
echo -n "  TypeScript check... "
if pnpm build --quiet 2>/dev/null; then
  echo -e "${GREEN}OK${NC}"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Fix: pnpm build"
  ERRORS=$((ERRORS + 1))
fi

# ============================================================================
# 2. Lint check
# ============================================================================
echo -n "  Lint check... "
if pnpm lint --quiet 2>/dev/null; then
  echo -e "${GREEN}OK${NC}"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Fix: pnpm lint --fix"
  ERRORS=$((ERRORS + 1))
fi

# ============================================================================
# 3. Unit tests (fast only — no integration)
# ============================================================================
echo -n "  Unit tests... "
if pnpm test -- --grep "unit" --reporter=dot 2>/dev/null; then
  echo -e "${GREEN}OK${NC}"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Fix: pnpm test"
  ERRORS=$((ERRORS + 1))
fi

# ============================================================================
# 4. Check for forbidden patterns
# ============================================================================
echo -n "  Forbidden patterns... "
STAGED_FILES=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(ts|tsx|js|jsx)$' || true)

FORBIDDEN=0
if [ -n "$STAGED_FILES" ]; then
  # Check for 'any' type usage
  if echo "$STAGED_FILES" | xargs grep -l ': any\b' 2>/dev/null | grep -v node_modules | grep -v '.d.ts' > /dev/null 2>&1; then
    echo ""
    echo -e "  ${RED}Found 'any' type in:${NC}"
    echo "$STAGED_FILES" | xargs grep -l ': any\b' 2>/dev/null | grep -v node_modules | grep -v '.d.ts' | sed 's/^/    /'
    FORBIDDEN=1
  fi

  # Check for console.log
  if echo "$STAGED_FILES" | xargs grep -l 'console\.log' 2>/dev/null | grep -v node_modules | grep -v '__tests__' > /dev/null 2>&1; then
    echo ""
    echo -e "  ${RED}Found console.log in:${NC}"
    echo "$STAGED_FILES" | xargs grep -l 'console\.log' 2>/dev/null | grep -v node_modules | grep -v '__tests__' | sed 's/^/    /'
    FORBIDDEN=1
  fi

  # Check for hardcoded secrets
  if echo "$STAGED_FILES" | xargs grep -lE '(password|secret|api.?key)\s*[:=]\s*["\x27][^"\x27]{8,}' 2>/dev/null | grep -v node_modules | grep -v '.example' | grep -v '__tests__' > /dev/null 2>&1; then
    echo ""
    echo -e "  ${RED}Possible hardcoded secrets in:${NC}"
    echo "$STAGED_FILES" | xargs grep -lE '(password|secret|api.?key)\s*[:=]\s*["\x27][^"\x27]{8,}' 2>/dev/null | grep -v node_modules | grep -v '.example' | grep -v '__tests__' | sed 's/^/    /'
    FORBIDDEN=1
  fi

  # Check for @ts-ignore
  if echo "$STAGED_FILES" | xargs grep -l '@ts-ignore\|@ts-expect-error' 2>/dev/null | grep -v node_modules > /dev/null 2>&1; then
    echo ""
    echo -e "  ${RED}Found @ts-ignore in:${NC}"
    echo "$STAGED_FILES" | xargs grep -l '@ts-ignore\|@ts-expect-error' 2>/dev/null | grep -v node_modules | sed 's/^/    /'
    FORBIDDEN=1
  fi
fi

if [ $FORBIDDEN -eq 0 ]; then
  echo -e "${GREEN}OK${NC}"
else
  ERRORS=$((ERRORS + 1))
fi

# ============================================================================
# 5. Check for .env files being committed
# ============================================================================
echo -n "  No secrets staged... "
if git diff --cached --name-only | grep -E '\.env$|\.env\.local|\.env\.production' > /dev/null 2>&1; then
  echo -e "${RED}FAIL${NC}"
  echo "  .env files should NOT be committed. Add to .gitignore."
  ERRORS=$((ERRORS + 1))
else
  echo -e "${GREEN}OK${NC}"
fi

# ============================================================================
# RESULT
# ============================================================================
echo ""
if [ $ERRORS -gt 0 ]; then
  echo -e "${RED}Pre-commit failed with $ERRORS error(s). Fix and try again.${NC}"
  echo -e "${YELLOW}To skip (NOT recommended): git commit --no-verify${NC}"
  exit 1
else
  echo -e "${GREEN}All pre-commit checks passed!${NC}"
  exit 0
fi

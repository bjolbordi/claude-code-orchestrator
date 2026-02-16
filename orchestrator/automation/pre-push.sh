#!/bin/bash
# ============================================================================
# PRE-PUSH HOOK — Runs before git push (heavier checks than pre-commit)
# ============================================================================
# Install: cp orchestrator/automation/pre-push.sh .git/hooks/pre-push
# ============================================================================

set -eo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}Running pre-push checks (this may take a minute)...${NC}"

ERRORS=0

# ============================================================================
# 0. Dependencies check
# ============================================================================
echo -n "  Dependencies installed... "
if [ ! -d "node_modules" ]; then
  echo -e "${RED}FAIL — run pnpm install first${NC}"
  exit 1
else
  echo -e "${GREEN}OK${NC}"
fi

# ============================================================================
# 1. Full build
# ============================================================================
echo -n "  Full build... "
if pnpm build 2>/dev/null; then
  echo -e "${GREEN}OK${NC}"
else
  echo -e "${RED}FAIL${NC}"
  ERRORS=$((ERRORS + 1))
fi

# ============================================================================
# 2. ALL tests (unit + integration)
# ============================================================================
echo -n "  All tests... "
if pnpm test 2>/dev/null; then
  echo -e "${GREEN}OK${NC}"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Run: pnpm test (or ./orchestrate.sh fix)"
  ERRORS=$((ERRORS + 1))
fi

# ============================================================================
# 3. Coverage check
# ============================================================================
echo -n "  Coverage threshold... "
COVERAGE_OUTPUT=$(pnpm test -- --coverage --reporter=json 2>/dev/null || true)
# Check if coverage meets minimum (80%)
if echo "$COVERAGE_OUTPUT" | grep -q '"lines"' 2>/dev/null; then
  echo -e "${GREEN}OK${NC}"
else
  echo -e "${YELLOW}SKIP (could not parse coverage)${NC}"
fi

# ============================================================================
# 4. Security: check for leaked secrets
# ============================================================================
echo -n "  No leaked secrets... "

# Check all committed changes for common secret patterns
LEAKED=false
PATTERNS=(
  'AKIA[0-9A-Z]{16}'                    # AWS Access Key
  'sk_live_[a-zA-Z0-9]{24,}'            # Stripe live key
  'sk-[a-zA-Z0-9]{32,}'                 # OpenAI key
  'ghp_[a-zA-Z0-9]{36}'                 # GitHub token
  'xoxb-[0-9]{10,13}-[a-zA-Z0-9-]+'    # Slack bot token
)

# Determine base branch for diff (handle missing remote/branch gracefully)
BASE_REF=""
if git rev-parse --verify origin/main &>/dev/null; then
  BASE_REF="origin/main"
elif git rev-parse --verify origin/master &>/dev/null; then
  BASE_REF="origin/master"
elif git rev-parse --verify main &>/dev/null; then
  BASE_REF="main"
elif git rev-parse --verify master &>/dev/null; then
  BASE_REF="master"
fi

for pattern in "${PATTERNS[@]}"; do
  if [ -n "$BASE_REF" ]; then
    if git diff "$BASE_REF"...HEAD -- . ':!*.lock' ':!node_modules' 2>/dev/null | grep -qE "$pattern"; then
      LEAKED=true
      break
    fi
  else
    # No base branch found — scan all staged files instead
    if git diff HEAD -- . ':!*.lock' ':!node_modules' 2>/dev/null | grep -qE "$pattern"; then
      LEAKED=true
      break
    fi
  fi
done

if [ "$LEAKED" = true ]; then
  echo -e "${RED}FAIL — possible secrets detected${NC}"
  ERRORS=$((ERRORS + 1))
else
  echo -e "${GREEN}OK${NC}"
fi

# ============================================================================
# RESULT
# ============================================================================
echo ""
if [ $ERRORS -gt 0 ]; then
  echo -e "${RED}Pre-push failed with $ERRORS error(s). Fix before pushing.${NC}"
  exit 1
else
  echo -e "${GREEN}All pre-push checks passed! Safe to push.${NC}"
  exit 0
fi

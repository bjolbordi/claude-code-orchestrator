#!/bin/bash
# ============================================================================
# ENV VALIDATOR — Checks all required tools and env vars before building
# ============================================================================
# Usage: ./validate-env.sh
# Run this BEFORE orchestrate.sh to catch setup issues early
# ============================================================================

set -uo pipefail

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

ERRORS=0
WARNINGS=0

check() { echo -n "  $1... "; }
pass()  { echo -e "${GREEN}OK${NC} $1"; }
fail()  { echo -e "${RED}MISSING${NC} $1"; ERRORS=$((ERRORS + 1)); }
warn()  { echo -e "${YELLOW}WARN${NC} $1"; WARNINGS=$((WARNINGS + 1)); }

echo ""
echo -e "${BLUE}═══════════════════════════════════════${NC}"
echo -e "${BLUE}  Environment Validation${NC}"
echo -e "${BLUE}═══════════════════════════════════════${NC}"
echo ""

# ============================================================================
# CLI TOOLS
# ============================================================================
echo "Required CLI tools:"

check "Node.js"
if command -v node &> /dev/null; then
  NODE_VER=$(node -v)
  NODE_MAJOR=$(echo "$NODE_VER" | sed 's/v//' | cut -d. -f1)
  if [ "$NODE_MAJOR" -ge 20 ]; then
    pass "$NODE_VER"
  else
    fail "Found $NODE_VER but need v20+"
  fi
else
  fail "Install from https://nodejs.org"
fi

check "pnpm"
if command -v pnpm &> /dev/null; then
  PNPM_VER=$(pnpm -v)
  pass "v$PNPM_VER"
else
  fail "Install: npm install -g pnpm"
fi

check "Docker"
if command -v docker &> /dev/null; then
  DOCKER_VER=$(docker --version 2>/dev/null | head -1)
  pass "$DOCKER_VER"
else
  warn "Not installed. Docker phases will be skipped."
fi

check "Docker Compose"
if docker compose version &> /dev/null; then
  DC_VER=$(docker compose version --short 2>/dev/null)
  pass "v$DC_VER"
elif command -v docker-compose &> /dev/null; then
  pass "$(docker-compose --version)"
else
  warn "Not found. Use 'docker compose' (v2) or install docker-compose."
fi

check "Git"
if command -v git &> /dev/null; then
  pass "$(git --version)"
else
  fail "Install git"
fi

check "Claude Code CLI"
if command -v claude &> /dev/null; then
  pass "installed"
else
  fail "Install: npm install -g @anthropic-ai/claude-code"
fi

echo ""

# ============================================================================
# ENV FILE
# ============================================================================
echo "Environment file:"

check ".env file"
if [ -f ".env" ]; then
  pass "found"

  # Check required vars
  REQUIRED_VARS=("MONGODB_URI" "JWT_SECRET" "JWT_REFRESH_SECRET")

  for var in "${REQUIRED_VARS[@]}"; do
    check "  $var"
    if grep -q "^${var}=" .env 2>/dev/null; then
      VAL=$(grep "^${var}=" .env | cut -d= -f2-)
      if [ -z "$VAL" ] || echo "$VAL" | grep -q "change-me\|your-secret\|placeholder"; then
        warn "set but looks like placeholder"
      else
        pass "set"
      fi
    else
      fail "not set in .env"
    fi
  done
elif [ -f ".env.example" ]; then
  warn "No .env file. Run: cp .env.example .env"
else
  fail "No .env or .env.example found"
fi

echo ""

# ============================================================================
# PROJECT STRUCTURE
# ============================================================================
echo "Project structure:"

REQUIRED_FILES=("package.json" "pnpm-workspace.yaml" "turbo.json" "tsconfig.json" "SPEC.md" "CLAUDE.md")
for f in "${REQUIRED_FILES[@]}"; do
  check "$f"
  if [ -f "$f" ]; then
    pass "found"
  else
    fail "not found"
  fi
done

REQUIRED_DIRS=("packages/shared" "packages/database" "apps/api")
for d in "${REQUIRED_DIRS[@]}"; do
  check "$d/"
  if [ -d "$d" ]; then
    pass "exists"
  else
    fail "missing"
  fi
done

echo ""

# ============================================================================
# SPEC CHECK
# ============================================================================
echo "SPEC.md content:"

check "Has models defined"
if grep -q "^### " SPEC.md 2>/dev/null && ! grep -q "{{ModelName}}" SPEC.md 2>/dev/null; then
  pass "models found"
else
  warn "SPEC.md still has {{placeholders}} — fill them in first"
fi

check "Has endpoints defined"
if grep -q "^GET\|^POST\|^PATCH\|^DELETE" SPEC.md 2>/dev/null; then
  ENDPOINT_COUNT=$(grep -c "^GET\|^POST\|^PATCH\|^DELETE" SPEC.md 2>/dev/null || echo "0")
  pass "$ENDPOINT_COUNT endpoints found"
else
  warn "No endpoints found in SPEC.md"
fi

echo ""

# ============================================================================
# PORTS
# ============================================================================
echo "Port availability:"

for port in 3000 3001 27017 6379; do
  check "Port $port"
  PORT_IN_USE=false

  # Windows (Git Bash / MSYS)
  if [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OS" == "Windows_NT" ]]; then
    if netstat -ano 2>/dev/null | grep -q ":$port "; then
      PORT_IN_USE=true
    fi
  # Linux
  elif command -v ss &> /dev/null; then
    if ss -tln 2>/dev/null | grep -q ":$port "; then
      PORT_IN_USE=true
    fi
  # macOS / fallback
  elif command -v lsof &> /dev/null; then
    if lsof -i ":$port" &> /dev/null; then
      PORT_IN_USE=true
    fi
  fi

  if [ "$PORT_IN_USE" = true ]; then
    warn "in use (may conflict)"
  else
    pass "available"
  fi
done

echo ""

# ============================================================================
# SUMMARY
# ============================================================================
echo -e "${BLUE}═══════════════════════════════════════${NC}"
if [ $ERRORS -eq 0 ]; then
  echo -e "${GREEN}  Ready to build! $WARNINGS warning(s).${NC}"
  echo -e "${GREEN}  Run: ./orchestrate.sh${NC}"
else
  echo -e "${RED}  $ERRORS error(s), $WARNINGS warning(s).${NC}"
  echo -e "${RED}  Fix errors above before running orchestrate.sh${NC}"
fi
echo -e "${BLUE}═══════════════════════════════════════${NC}"
echo ""

exit $ERRORS

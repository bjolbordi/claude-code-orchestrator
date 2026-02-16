#!/bin/bash
# ============================================================================
# ONE-CLICK BUILD LAUNCHER — Generates and builds a full-stack project
# ============================================================================
# This is the ULTIMATE one-click automation script.
# Usage:
#   ./start-build.sh "My Project"                # Generate + build all 12 phases
#   ./start-build.sh "My Project" --backend      # Build backend only (phases 1-9)
#   ./start-build.sh "My Project" --frontend     # Build frontend only (phases 10-12)
#   ./start-build.sh "My Project" --from 5       # Resume from phase 5
#   ./start-build.sh "My Project" --test-only    # Run tests on existing project
# ============================================================================

set -euo pipefail

PROJECT_NAME="${1:?Usage: $0 \"Project Name\" [--backend|--frontend|--from N|--test-only]}"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ORCHESTRATOR_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
WORKSPACE_DIR="$(cd "$ORCHESTRATOR_DIR/.." && pwd)"
PROJECTS_DIR="$WORKSPACE_DIR/projects"
PROJECT_SLUG=$(echo "$PROJECT_NAME" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | tr -cd 'a-z0-9-')
PROJECT_DIR="$PROJECTS_DIR/$PROJECT_SLUG"

# Parse flags
MODE="all"
FROM_PHASE=1
shift || true

while [[ $# -gt 0 ]]; do
  case $1 in
    --backend)    MODE="backend"; shift ;;
    --frontend)   MODE="frontend"; shift ;;
    --from)       FROM_PHASE="$2"; shift 2 ;;
    --test-only)  MODE="test"; shift ;;
    *)            shift ;;
  esac
done

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

echo ""
echo -e "${BOLD}${CYAN}══════════════════════════════════════════════════${NC}"
echo -e "${BOLD}${CYAN}  FULL-STACK PROJECT BUILDER                      ${NC}"
echo -e "${BOLD}${CYAN}  Claude Code Orchestrator                        ${NC}"
echo -e "${BOLD}${CYAN}══════════════════════════════════════════════════${NC}"
echo ""
echo -e "  Project: ${BOLD}$PROJECT_NAME${NC}"
echo -e "  Slug:    ${PROJECT_SLUG}"
echo -e "  Mode:    ${MODE}"
echo -e "  Output:  ${PROJECT_DIR}"
echo ""

# ============================================================================
# STEP 1: GENERATE PROJECT (if it doesn't exist)
# ============================================================================
if [ ! -d "$PROJECT_DIR" ]; then
  echo -e "${BLUE}[1/4]${NC} Generating project scaffold..."
  bash "$ORCHESTRATOR_DIR/generators/new-project.sh" "$PROJECT_NAME"
  echo ""
else
  echo -e "${BLUE}[1/4]${NC} Project already exists at $PROJECT_DIR"
  echo ""
fi

# ============================================================================
# STEP 2: CHECK FOR SPEC.MD
# ============================================================================
if [ ! -f "$PROJECT_DIR/SPEC.md" ] || grep -q "{{PROJECT_NAME}}" "$PROJECT_DIR/SPEC.md" 2>/dev/null; then
  echo -e "${YELLOW}[2/4]${NC} SPEC.md needs to be filled in."
  echo ""
  echo -e "  ${BOLD}Your SPEC.md has unfilled placeholders.${NC}"
  echo ""
  echo "  Option A: Fill it manually at: $PROJECT_DIR/SPEC.md"
  echo "  Option B: Have Claude fill it (run from a SEPARATE terminal):"
  echo ""
  echo "    cd $PROJECT_DIR"
  echo "    claude \"Read SPEC.md and fill in all placeholders for $PROJECT_NAME. "
  echo "    This is a [describe your project]. Include all data models, endpoints, "
  echo "    validation rules, and business logic.\""
  echo ""
  echo -e "  ${YELLOW}After filling SPEC.md, re-run this script to start building.${NC}"
  exit 0
fi

echo -e "${GREEN}[2/4]${NC} SPEC.md is ready"

# ============================================================================
# STEP 3: RUN ORCHESTRATOR
# ============================================================================
echo -e "${BLUE}[3/4]${NC} Starting orchestrator..."
echo ""

cd "$PROJECT_DIR"

case "$MODE" in
  all)
    bash orchestrate.sh "$FROM_PHASE"
    ;;
  backend)
    if [ "$FROM_PHASE" -lt 10 ]; then
      # Run phases FROM_PHASE to 9
      for phase in $(seq "$FROM_PHASE" 9); do
        bash orchestrate.sh phase "$phase"
        sleep 3
      done
    fi
    ;;
  frontend)
    # Run phases 10-12
    for phase in $(seq 10 12); do
      bash orchestrate.sh phase "$phase"
      sleep 3
    done
    ;;
  test)
    bash orchestrate.sh test
    ;;
esac

# ============================================================================
# STEP 4: FINAL VERIFICATION
# ============================================================================
echo ""
echo -e "${BLUE}[4/4]${NC} Final verification..."

if [ -f "$PROJECT_DIR/scripts/build-all.sh" ]; then
  bash "$PROJECT_DIR/scripts/build-all.sh" --skip-e2e
fi

echo ""
echo -e "${BOLD}${GREEN}══════════════════════════════════════════════════${NC}"
echo -e "${BOLD}${GREEN}  BUILD COMPLETE                                   ${NC}"
echo -e "${BOLD}${GREEN}══════════════════════════════════════════════════${NC}"
echo ""
echo -e "  Project: ${BOLD}$PROJECT_DIR${NC}"
echo ""
echo "  Next steps:"
echo "    cd $PROJECT_DIR"
echo "    pnpm dev                    # Start all services"
echo "    pnpm --filter web dev       # Start frontend only"
echo "    pnpm test                   # Run all tests"
echo "    pnpm test:e2e               # Run Playwright tests"
echo "    docker compose up           # Start with Docker"
echo ""

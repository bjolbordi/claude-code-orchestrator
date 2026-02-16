#!/bin/bash
# ============================================================================
# WATCH & TEST — Auto-run related tests when files change
# ============================================================================
# Usage:
#   ./watch-and-test.sh              # Watch all source files
#   ./watch-and-test.sh --fix        # Watch + auto-fix with Claude on failure
# ============================================================================
# Requires: pnpm vitest (has built-in watch mode)
# ============================================================================

set -uo pipefail

# Detect if running from project root or automation/ subdirectory
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
if [ -f "$SCRIPT_DIR/package.json" ]; then
  PROJECT_DIR="$SCRIPT_DIR"
else
  PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
fi
AUTO_FIX=false

# Parse args
while [[ $# -gt 0 ]]; do
  case $1 in
    --fix) AUTO_FIX=true; shift ;;
    *)     shift ;;
  esac
done

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}═══════════════════════════════════════${NC}"
echo -e "${CYAN}  WATCH & TEST — File change detector${NC}"
echo -e "${CYAN}═══════════════════════════════════════${NC}"
echo ""
echo -e "  Auto-fix: ${AUTO_FIX}"
echo -e "  Project:  ${PROJECT_DIR}"
echo ""

cd "$PROJECT_DIR"

if [ "$AUTO_FIX" = true ]; then
  echo -e "${YELLOW}Auto-fix mode: Claude will fix test failures automatically${NC}"
  echo ""

  # Run vitest in watch mode, pipe output, detect failures
  # fix-loop.sh is copied into each project by new-project.sh
  FIX_SCRIPT="$PROJECT_DIR/fix-loop.sh"
  if [ ! -f "$FIX_SCRIPT" ]; then
    echo -e "${RED}fix-loop.sh not found at $FIX_SCRIPT${NC}"
    echo "Run without --fix or copy fix-loop.sh to your project root."
    exit 1
  fi

  pnpm vitest --watch 2>&1 | while IFS= read -r line; do
    echo "$line"

    # Detect test failure
    if echo "$line" | grep -qE "FAIL|Tests.*failed"; then
      echo ""
      echo -e "${RED}Test failure detected! Running fix loop...${NC}"
      bash "$FIX_SCRIPT" --max 3
    fi
  done
else
  # Standard watch mode — just vitest watch
  pnpm vitest --watch
fi

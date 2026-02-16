#!/bin/bash
# ============================================================================
# START PROJECT — The one command you actually run
# ============================================================================
# Usage:
#   ./start-project.sh "Project Name" /path/to/client-requirements.md
#   ./start-project.sh "Project Name" (then paste requirements interactively)
# ============================================================================

set -euo pipefail

ORCHESTRATOR_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PROJECT_NAME="${1:?Usage: $0 \"Project Name\" [/path/to/requirements.md]}"
REQUIREMENTS_FILE="${2:-}"
PROJECT_SLUG=$(echo "$PROJECT_NAME" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | tr -cd 'a-z0-9-')
# IMPORTANT: Projects go to projects/ folder NEXT TO orchestrator, never inside it
WORKSPACE_DIR="$(cd "$ORCHESTRATOR_DIR/.." && pwd)"
PROJECTS_DIR="$WORKSPACE_DIR/projects"

mkdir -p "$PROJECTS_DIR"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo ""
echo -e "${CYAN}═══════════════════════════════════════════════${NC}"
echo -e "${CYAN}  Starting New Project: $PROJECT_NAME${NC}"
echo -e "${CYAN}═══════════════════════════════════════════════${NC}"
echo ""

# ============================================================================
# STEP 1: Generate project scaffold
# ============================================================================
echo -e "${BLUE}[Step 1/4]${NC} Generating project scaffold..."

bash "$ORCHESTRATOR_DIR/generators/new-project.sh" "$PROJECT_NAME"

PROJECT_DIR="$PROJECTS_DIR/$PROJECT_SLUG"
cd "$PROJECT_DIR"

echo -e "${GREEN}[OK]${NC} Project scaffold ready at: $PROJECT_DIR"
echo ""

# ============================================================================
# STEP 2: Generate SPEC.md from client requirements
# ============================================================================
echo -e "${BLUE}[Step 2/4]${NC} Generating SPEC.md from your requirements..."

if [ -n "$REQUIREMENTS_FILE" ] && [ -f "$REQUIREMENTS_FILE" ]; then
  # Client doc provided as file
  echo "  Using requirements file: $REQUIREMENTS_FILE"

  claude --print "
You are setting up a new backend project called '$PROJECT_NAME'.

TASK: Read the client requirements document and fill in SPEC.md.

1. Read the client requirements: $REQUIREMENTS_FILE
2. Read the SPEC.md template in this directory (it has {{placeholders}})
3. Fill in SPEC.md completely with:
   - Project overview (what the app does)
   - ALL data models (every field, every type, every index)
   - ALL API endpoints (public + admin, with auth requirements)
   - ALL validation rules (Zod schemas for every input)
   - ALL business logic rules (step-by-step flows)
   - Security requirements
   - Testing requirements
   - Docker setup (what services are needed)
   - Environment variables
   - Acceptance criteria
   - Phase execution order (what to build first)

Be THOROUGH. Every field in every model. Every endpoint with method and path.
Every validation rule. Every business flow step-by-step.

The more detail in SPEC.md = the better the auto-built code.
Do NOT leave any {{placeholders}} — replace them all.
Do NOT leave any TODOs — fill in everything now.
"

elif [ -n "$REQUIREMENTS_FILE" ]; then
  echo -e "${YELLOW}[WARN]${NC} File not found: $REQUIREMENTS_FILE"
  echo "  You can fill SPEC.md manually or run Claude later."
  echo ""
  echo "  To fill SPEC.md later with a document:"
  echo "    claude \"Read /path/to/client-doc.md and fill in SPEC.md with all details\""
  echo ""
  echo "  To fill SPEC.md later from conversation notes:"
  echo "    claude \"Fill SPEC.md for: [paste your notes here]\""
  echo ""

else
  # No file provided — interactive mode
  echo ""
  echo -e "${YELLOW}No requirements file provided.${NC}"
  echo ""
  echo "You have 3 options to fill SPEC.md:"
  echo ""
  echo "  Option A — Give Claude a document:"
  echo "    claude \"Read /path/to/client-doc.md and fill in SPEC.md\""
  echo ""
  echo "  Option B — Tell Claude what the client wants:"
  echo "    claude \"Fill SPEC.md for: [describe the project here]\""
  echo ""
  echo "  Option C — Edit SPEC.md manually in your editor"
  echo ""
fi

echo -e "${GREEN}[OK]${NC} SPEC.md ready"
echo ""

# ============================================================================
# STEP 3: Create .env from example
# ============================================================================
echo -e "${BLUE}[Step 3/4]${NC} Setting up environment..."

if [ -f ".env.example" ] && [ ! -f ".env" ]; then
  cp .env.example .env
  echo -e "${GREEN}[OK]${NC} .env created from .env.example"
else
  echo -e "${GREEN}[OK]${NC} .env already exists"
fi
echo ""

# ============================================================================
# STEP 4: Ready to build
# ============================================================================
echo -e "${BLUE}[Step 4/4]${NC} Project ready!"
echo ""
echo -e "${CYAN}═══════════════════════════════════════════════${NC}"
echo -e "${CYAN}  $PROJECT_NAME is ready to build!${NC}"
echo -e "${CYAN}═══════════════════════════════════════════════${NC}"
echo ""
echo "Your project: $PROJECT_DIR"
echo ""
echo "What to do now:"
echo ""
echo "  1. Make sure SPEC.md is filled in (check it)"
echo "     cat SPEC.md"
echo ""
echo "  2. Start building:"
echo "     ./orchestrate.sh              # Build everything"
echo "     ./orchestrate.sh phase 1      # Or phase by phase"
echo ""
echo "  3. When tests fail:"
echo "     ./fix-loop.sh                 # Auto-fix"
echo ""
echo "  4. Verify completeness:"
echo "     ./orchestrate.sh check        # Run checklist"
echo ""

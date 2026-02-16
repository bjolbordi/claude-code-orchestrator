#!/bin/bash
# ============================================================================
# NEW PROJECT GENERATOR
# ============================================================================
# Usage: ./new-project.sh my-saas-app
# Creates: full project scaffold with orchestrator structure
# ============================================================================

set -euo pipefail

PROJECT_NAME="${1:?Usage: $0 <project-name>}"
PROJECT_SLUG=$(echo "$PROJECT_NAME" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | tr -cd 'a-z0-9-')
ORCHESTRATOR_DIR="$(cd "$(dirname "$0")/.." && pwd)"
# IMPORTANT: Projects go to projects/ folder NEXT TO orchestrator, never inside it
WORKSPACE_DIR="$(cd "$ORCHESTRATOR_DIR/.." && pwd)"
PROJECTS_DIR="$WORKSPACE_DIR/projects"
TARGET_DIR="$PROJECTS_DIR/$PROJECT_SLUG"

mkdir -p "$PROJECTS_DIR"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()     { echo -e "${BLUE}[GEN]${NC} $1"; }
success() { echo -e "${GREEN}[OK]${NC} $1"; }
warn()    { echo -e "${YELLOW}[!]${NC} $1"; }

echo ""
echo -e "${GREEN}═══════════════════════════════════════${NC}"
echo -e "${GREEN}  New Project: $PROJECT_NAME${NC}"
echo -e "${GREEN}  Slug: $PROJECT_SLUG${NC}"
echo -e "${GREEN}  Target: $TARGET_DIR${NC}"
echo -e "${GREEN}═══════════════════════════════════════${NC}"
echo ""

if [ -d "$TARGET_DIR" ]; then
  warn "Directory $TARGET_DIR already exists!"
  read -p "Overwrite? (y/N): " confirm
  if [ "$confirm" != "y" ]; then
    echo "Aborted."
    exit 0
  fi
fi

# ============================================================================
# 1. CREATE DIRECTORY STRUCTURE
# ============================================================================
log "Creating directory structure..."

mkdir -p "$TARGET_DIR"/{packages/{shared/src/{types,validators,constants,utils},database/src/{models,seeds,migrations},queue/src/{queues,workers}},apps/{api/src/{config,middleware,routes,controllers,services,__tests__/{factories,unit/services,integration}},admin-api/src/{config,middleware,routes,controllers,services,__tests__/integration},worker/src/config,web/src/{components,pages,services,hooks,lib,types,i18n,assets,test},web/public},e2e/tests,scripts,.agent-logs}

success "Directory structure created"

# ============================================================================
# 2. COPY TEMPLATES
# ============================================================================
log "Copying templates..."

# Spec and Claude templates
cp "$ORCHESTRATOR_DIR/specs/SPEC.template.md" "$TARGET_DIR/SPEC.md"
cp "$ORCHESTRATOR_DIR/specs/CLAUDE.template.md" "$TARGET_DIR/CLAUDE.md"
cp "$ORCHESTRATOR_DIR/specs/CHECKLIST.md" "$TARGET_DIR/CHECKLIST.md"

# Replace placeholders
if [[ "$OSTYPE" == "darwin"* ]]; then
  SED_CMD="sed -i ''"
else
  SED_CMD="sed -i"
fi

$SED_CMD "s/{{PROJECT_NAME}}/$PROJECT_NAME/g" "$TARGET_DIR/SPEC.md"
$SED_CMD "s/{{PROJECT_SLUG}}/$PROJECT_SLUG/g" "$TARGET_DIR/SPEC.md"
$SED_CMD "s/{{project}}/$PROJECT_SLUG/g" "$TARGET_DIR/CLAUDE.md"

# Automation scripts — copied INTO each project so they work standalone
cp "$ORCHESTRATOR_DIR/automation/orchestrate.sh" "$TARGET_DIR/orchestrate.sh"
cp "$ORCHESTRATOR_DIR/automation/fix-loop.sh" "$TARGET_DIR/fix-loop.sh"
cp "$ORCHESTRATOR_DIR/automation/watch-and-test.sh" "$TARGET_DIR/watch-and-test.sh"
cp "$ORCHESTRATOR_DIR/automation/pre-commit.sh" "$TARGET_DIR/pre-commit.sh"
cp "$ORCHESTRATOR_DIR/automation/pre-push.sh" "$TARGET_DIR/pre-push.sh"
cp "$ORCHESTRATOR_DIR/automation/validate-env.sh" "$TARGET_DIR/validate-env.sh"
cp "$ORCHESTRATOR_DIR/reporting/test-report.template.sh" "$TARGET_DIR/test-report.sh"
chmod +x "$TARGET_DIR"/*.sh

# Docker — Dockerfiles for ALL apps
cp "$ORCHESTRATOR_DIR/core/docker/docker-compose.template.yml" "$TARGET_DIR/docker-compose.yml"
cp "$ORCHESTRATOR_DIR/core/docker/Dockerfile.template" "$TARGET_DIR/apps/api/Dockerfile"
cp "$ORCHESTRATOR_DIR/core/docker/Dockerfile.template" "$TARGET_DIR/apps/admin-api/Dockerfile"
cp "$ORCHESTRATOR_DIR/core/docker/Dockerfile.template" "$TARGET_DIR/apps/worker/Dockerfile"

# Fix Dockerfile references per app
sed -i "s|@project/api|@${PROJECT_SLUG}/api|g; s|apps/api|apps/api|g; s|EXPOSE 3000|EXPOSE 3000|g" "$TARGET_DIR/apps/api/Dockerfile"
sed -i "s|@project/api|@${PROJECT_SLUG}/admin-api|g; s|apps/api|apps/admin-api|g; s|EXPOSE 3000|EXPOSE 3001|g" "$TARGET_DIR/apps/admin-api/Dockerfile"
sed -i "s|@project/api|@${PROJECT_SLUG}/worker|g; s|apps/api|apps/worker|g; s|EXPOSE 3000||g; s|server.js|index.js|g" "$TARGET_DIR/apps/worker/Dockerfile"

# Fix docker-compose DB name
sed -i "s|\${DB_NAME:-myapp}|${PROJECT_SLUG}|g" "$TARGET_DIR/docker-compose.yml"

# Endpoint generator — copy to project and replace @project
cp "$ORCHESTRATOR_DIR/generators/new-endpoint.sh" "$TARGET_DIR/new-endpoint.sh"
chmod +x "$TARGET_DIR/new-endpoint.sh"

# Core code templates
cp "$ORCHESTRATOR_DIR/core/errors/app-error.template.ts" "$TARGET_DIR/packages/shared/src/errors.ts"
cp "$ORCHESTRATOR_DIR/core/validation/validate.middleware.template.ts" "$TARGET_DIR/apps/api/src/middleware/validate.middleware.ts"
cp "$ORCHESTRATOR_DIR/core/response/response.helper.template.ts" "$TARGET_DIR/packages/shared/src/utils/response.ts"
cp "$ORCHESTRATOR_DIR/core/auth/auth.middleware.template.ts" "$TARGET_DIR/apps/api/src/middleware/auth.middleware.ts"
cp "$ORCHESTRATOR_DIR/core/errors/error-handler.template.ts" "$TARGET_DIR/apps/api/src/middleware/error-handler.middleware.ts"
cp "$ORCHESTRATOR_DIR/core/logger/logger.template.ts" "$TARGET_DIR/packages/shared/src/utils/logger.ts"
cp "$ORCHESTRATOR_DIR/core/security/security.middleware.template.ts" "$TARGET_DIR/apps/api/src/middleware/security.middleware.ts"
cp "$ORCHESTRATOR_DIR/core/database/connection.template.ts" "$TARGET_DIR/packages/database/src/connection.ts"

# Testing templates
cp "$ORCHESTRATOR_DIR/testing/backend/vitest.config.template.ts" "$TARGET_DIR/apps/api/vitest.config.ts"
cp "$ORCHESTRATOR_DIR/testing/backend/setup.template.ts" "$TARGET_DIR/apps/api/src/__tests__/setup.ts"
cp "$ORCHESTRATOR_DIR/testing/backend/factory.template.ts" "$TARGET_DIR/apps/api/src/__tests__/factories/base.factory.ts"
cp "$ORCHESTRATOR_DIR/testing/backend/matchers.template.ts" "$TARGET_DIR/apps/api/src/__tests__/matchers.ts"

# E2E testing
mkdir -p "$TARGET_DIR/e2e"
cp "$ORCHESTRATOR_DIR/testing/frontend/e2e/playwright.config.template.ts" "$TARGET_DIR/e2e/playwright.config.ts"

success "Templates copied"

# ============================================================================
# 2b. REPLACE ALL PLACEHOLDERS
# ============================================================================
log "Replacing placeholders across all files..."

# Replace @project with actual project slug in ALL generated .ts files
find "$TARGET_DIR" -name "*.ts" -type f -exec sed -i "s|@project/|@${PROJECT_SLUG}/|g" {} +

# Replace remaining {{project}} in all files
find "$TARGET_DIR" -name "*.ts" -o -name "*.md" -o -name "*.json" -o -name "*.sh" | while read -r f; do
  sed -i "s|{{project}}|${PROJECT_SLUG}|g" "$f" 2>/dev/null || true
  sed -i "s|{{PROJECT_NAME}}|${PROJECT_NAME}|g" "$f" 2>/dev/null || true
  sed -i "s|{{PROJECT_SLUG}}|${PROJECT_SLUG}|g" "$f" 2>/dev/null || true
done

# Fix new-endpoint.sh to use actual project slug
sed -i "s|@project/|@${PROJECT_SLUG}/|g" "$TARGET_DIR/new-endpoint.sh"

success "Placeholders replaced"

# ============================================================================
# 3. GENERATE PACKAGE FILES
# ============================================================================
log "Generating package files..."

# Root package.json
cat > "$TARGET_DIR/package.json" << ROOTPKG
{
  "name": "$PROJECT_SLUG",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "build": "turbo build",
    "dev": "turbo dev",
    "test": "turbo test",
    "test:e2e": "cd e2e && pnpm exec playwright test",
    "lint": "turbo lint",
    "clean": "turbo clean && rm -rf node_modules"
  },
  "devDependencies": {
    "turbo": "^2.0.0",
    "typescript": "^5.4.0",
    "@typescript-eslint/parser": "^7.3.0",
    "@typescript-eslint/eslint-plugin": "^7.3.0",
    "eslint": "^8.57.0",
    "prettier": "^3.2.0"
  },
  "packageManager": "pnpm@9.0.0"
}
ROOTPKG

# pnpm-workspace.yaml
cat > "$TARGET_DIR/pnpm-workspace.yaml" << WORKSPACE
packages:
  - "packages/*"
  - "apps/*"
  - "e2e"
WORKSPACE

# turbo.json
cat > "$TARGET_DIR/turbo.json" << TURBO
{
  "\$schema": "https://turbo.build/schema.json",
  "globalDependencies": [".env"],
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "test": {
      "dependsOn": ["build"],
      "outputs": ["coverage/**"]
    },
    "lint": {
      "dependsOn": ["^build"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "clean": {
      "cache": false
    }
  }
}
TURBO

# Root tsconfig.json
cat > "$TARGET_DIR/tsconfig.json" << TSCONFIG
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "forceConsistentCasingInFileNames": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "resolveJsonModule": true,
    "outDir": "dist",
    "rootDir": "src"
  },
  "exclude": ["node_modules", "dist", "coverage"]
}
TSCONFIG

# .env.example
cat > "$TARGET_DIR/.env.example" << ENV
# Server
NODE_ENV=development
API_PORT=3000
ADMIN_API_PORT=3001

# MongoDB
MONGODB_URI=mongodb://localhost:27017/$PROJECT_SLUG

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=change-me-in-production-$(openssl rand -hex 16 2>/dev/null || echo "generate-a-real-secret")
JWT_REFRESH_SECRET=change-me-in-production-$(openssl rand -hex 16 2>/dev/null || echo "generate-a-real-secret")
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# App
APP_NAME=$PROJECT_NAME
APP_URL=http://localhost:3000
ADMIN_URL=http://localhost:3001

# Add project-specific variables below:
ENV

# .gitignore
cat > "$TARGET_DIR/.gitignore" << GITIGNORE
# Dependencies
node_modules/

# Build
dist/
.turbo/

# Environment
.env
.env.local
.env.production

# Testing
coverage/
test-results/
playwright-report/

# Logs
.agent-logs/
*.log

# IDE
.vscode/settings.json
.idea/

# OS
.DS_Store
Thumbs.db

# Docker
mongodb_data/
redis_data/
minio_data/
GITIGNORE

# Sub-package: shared
cat > "$TARGET_DIR/packages/shared/package.json" << SHAREDPKG
{
  "name": "@${PROJECT_SLUG}/shared",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "build": "tsup src/index.ts --format cjs,esm --dts",
    "dev": "tsup src/index.ts --format cjs,esm --dts --watch",
    "lint": "eslint src/",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "zod": "^3.22.0",
    "pino": "^8.19.0"
  },
  "devDependencies": {
    "tsup": "^8.0.0",
    "typescript": "^5.4.0"
  }
}
SHAREDPKG

cat > "$TARGET_DIR/packages/shared/tsconfig.json" << SHAREDTS
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
SHAREDTS

cat > "$TARGET_DIR/packages/shared/src/index.ts" << SHAREDIDX
// Types
// export * from './types/user.types';

// Validators
// export * from './validators/user.validator';

// Constants
// export * from './constants/roles';

// Utils
export * from './utils/response';
export * from './errors';
SHAREDIDX

# Sub-package: database
cat > "$TARGET_DIR/packages/database/package.json" << DBPKG
{
  "name": "@${PROJECT_SLUG}/database",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "build": "tsup src/index.ts --format cjs,esm --dts",
    "dev": "tsup src/index.ts --format cjs,esm --dts --watch",
    "lint": "eslint src/",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "mongoose": "^8.2.0",
    "@${PROJECT_SLUG}/shared": "workspace:*"
  },
  "devDependencies": {
    "tsup": "^8.0.0",
    "typescript": "^5.4.0"
  }
}
DBPKG

cat > "$TARGET_DIR/packages/database/tsconfig.json" << DBTS
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
DBTS

cat > "$TARGET_DIR/packages/database/src/index.ts" << DBIDX
export { connectDatabase, disconnectDatabase, checkDatabaseHealth, setupGracefulShutdown } from './connection';

// Models — export as you create them
// export { UserModel } from './models/User.model';
DBIDX

# Sub-package: queue
cat > "$TARGET_DIR/packages/queue/package.json" << QPKG
{
  "name": "@${PROJECT_SLUG}/queue",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "build": "tsup src/index.ts --format cjs,esm --dts",
    "dev": "tsup src/index.ts --format cjs,esm --dts --watch",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "bullmq": "^5.4.0",
    "ioredis": "^5.3.0"
  },
  "devDependencies": {
    "tsup": "^8.0.0",
    "typescript": "^5.4.0"
  }
}
QPKG

cat > "$TARGET_DIR/packages/queue/tsconfig.json" << QTS
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
QTS

cat > "$TARGET_DIR/packages/queue/src/index.ts" << QIDX
// Queue exports — add as you create queues
// export { imageProcessingQueue } from './queues/image-processing.queue';
QIDX

# App: api
cat > "$TARGET_DIR/apps/api/package.json" << APIPKG
{
  "name": "@${PROJECT_SLUG}/api",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "build": "tsup src/server.ts --format cjs",
    "dev": "tsx watch src/server.ts",
    "start": "node dist/server.js",
    "test": "vitest run",
    "test:watch": "vitest watch",
    "test:coverage": "vitest run --coverage",
    "lint": "eslint src/",
    "clean": "rm -rf dist coverage"
  },
  "dependencies": {
    "express": "^4.18.0",
    "express-async-errors": "^3.1.1",
    "helmet": "^7.1.0",
    "cors": "^2.8.5",
    "express-rate-limit": "^7.2.0",
    "jsonwebtoken": "^9.0.0",
    "bcrypt": "^5.1.0",
    "zod": "^3.22.0",
    "pino": "^8.19.0",
    "pino-pretty": "^11.0.0",
    "pino-http": "^9.0.0",
    "multer": "^1.4.5-lts.1",
    "@${PROJECT_SLUG}/shared": "workspace:*",
    "@${PROJECT_SLUG}/database": "workspace:*",
    "@${PROJECT_SLUG}/queue": "workspace:*"
  },
  "devDependencies": {
    "vitest": "^1.4.0",
    "@vitest/coverage-v8": "^1.4.0",
    "supertest": "^6.3.0",
    "mongodb-memory-server": "^9.1.0",
    "tsup": "^8.0.0",
    "tsx": "^4.7.0",
    "typescript": "^5.4.0",
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/jsonwebtoken": "^9.0.0",
    "@types/bcrypt": "^5.0.2",
    "@types/supertest": "^6.0.0",
    "@types/multer": "^1.4.11"
  }
}
APIPKG

cat > "$TARGET_DIR/apps/api/tsconfig.json" << APITS
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
APITS

# App: admin-api
cat > "$TARGET_DIR/apps/admin-api/package.json" << ADMINPKG
{
  "name": "@${PROJECT_SLUG}/admin-api",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "build": "tsup src/server.ts --format cjs",
    "dev": "tsx watch src/server.ts",
    "start": "node dist/server.js",
    "test": "vitest run",
    "lint": "eslint src/",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "express": "^4.18.0",
    "express-async-errors": "^3.1.1",
    "helmet": "^7.1.0",
    "cors": "^2.8.5",
    "express-rate-limit": "^7.2.0",
    "jsonwebtoken": "^9.0.0",
    "pino": "^8.19.0",
    "@${PROJECT_SLUG}/shared": "workspace:*",
    "@${PROJECT_SLUG}/database": "workspace:*"
  },
  "devDependencies": {
    "vitest": "^1.4.0",
    "supertest": "^6.3.0",
    "tsup": "^8.0.0",
    "tsx": "^4.7.0",
    "typescript": "^5.4.0",
    "@types/express": "^4.17.21"
  }
}
ADMINPKG

# App: worker
cat > "$TARGET_DIR/apps/worker/package.json" << WORKERPKG
{
  "name": "@${PROJECT_SLUG}/worker",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "build": "tsup src/index.ts --format cjs",
    "dev": "tsx watch src/index.ts",
    "start": "node dist/index.js",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "@${PROJECT_SLUG}/database": "workspace:*",
    "@${PROJECT_SLUG}/queue": "workspace:*"
  },
  "devDependencies": {
    "tsup": "^8.0.0",
    "tsx": "^4.7.0",
    "typescript": "^5.4.0"
  }
}
WORKERPKG

# Frontend web app
cat > "$TARGET_DIR/apps/web/package.json" << WEBPKG
{
  "name": "@${PROJECT_SLUG}/web",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext .ts,.tsx",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.23.0",
    "framer-motion": "^11.11.17",
    "lucide-react": "^0.460.0",
    "axios": "^1.7.0",
    "zustand": "^4.5.0",
    "react-hot-toast": "^2.4.1",
    "react-helmet-async": "^2.0.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.4.0",
    "vite": "^5.4.0",
    "vitest": "^1.6.0",
    "@testing-library/react": "^15.0.0",
    "@testing-library/jest-dom": "^6.4.0",
    "jsdom": "^24.0.0"
  }
}
WEBPKG

cat > "$TARGET_DIR/apps/web/tsconfig.json" << WEBTS
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "paths": { "@/*": ["./src/*"] },
    "baseUrl": "."
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
WEBTS

cat > "$TARGET_DIR/apps/web/tsconfig.node.json" << WEBNTS
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "noEmit": true,
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts", "tailwind.config.ts", "postcss.config.js"]
}
WEBNTS

# ESLint config
cat > "$TARGET_DIR/.eslintrc.json" << ESLINT
{
  "root": true,
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint"],
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended"
  ],
  "rules": {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "no-console": ["error", { "allow": ["warn", "error"] }]
  },
  "ignorePatterns": ["dist/", "node_modules/", "coverage/"]
}
ESLINT

# Prettier config
cat > "$TARGET_DIR/.prettierrc" << PRETTIER
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 100
}
PRETTIER

success "Package files generated"

# ============================================================================
# 4. SUMMARY
# ============================================================================
echo ""
echo -e "${GREEN}═══════════════════════════════════════${NC}"
echo -e "${GREEN}  Project $PROJECT_NAME created!${NC}"
echo -e "${GREEN}═══════════════════════════════════════${NC}"
echo ""
echo "Next steps:"
echo ""
echo "  1. cd $TARGET_DIR"
echo ""
echo "  2. Edit SPEC.md — fill in YOUR models, endpoints, business rules"
echo "     (Replace all {{placeholders}} with your actual project details)"
echo ""
echo "  3. Edit .env.example → copy to .env"
echo "     cp .env.example .env"
echo ""
echo "  4. Start building:"
echo "     ./orchestrate.sh          # Full auto build"
echo "     ./orchestrate.sh phase 1  # Phase by phase"
echo ""
echo "  5. When tests fail:"
echo "     ./fix-loop.sh             # Auto-fix with Claude"
echo ""
echo "Files created:"
find "$TARGET_DIR" -type f | sort | sed "s|$TARGET_DIR/|  |"
echo ""

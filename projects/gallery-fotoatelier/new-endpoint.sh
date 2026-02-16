#!/bin/bash
# ============================================================================
# NEW ENDPOINT GENERATOR
# ============================================================================
# Usage: ./new-endpoint.sh product
# Creates: routes, controller, service, validator, factory, tests
# ============================================================================

set -euo pipefail

RESOURCE="${1:?Usage: $0 <resource-name>}"
# Handle multi-word: "user-profile" → "user-profile" (file names)
RESOURCE_LOWER=$(echo "$RESOURCE" | tr '[:upper:]' '[:lower:]' | tr ' ' '-')
# Handle multi-word: "user-profile" → "UserProfile" (class names)
RESOURCE_UPPER=$(echo "$RESOURCE_LOWER" | sed -r 's/(^|-)(\w)/\U\2/g')
API_DIR="apps/api/src"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

log() { echo -e "${BLUE}[GEN]${NC} $1"; }
success() { echo -e "${GREEN}[OK]${NC} $1"; }

echo ""
log "Generating endpoint: $RESOURCE_LOWER"

# ============================================================================
# ROUTES
# ============================================================================
log "Creating routes..."
cat > "$API_DIR/routes/${RESOURCE_LOWER}.routes.ts" << EOF
import { Router } from 'express';
import { ${RESOURCE_LOWER}Controller } from '../controllers/${RESOURCE_LOWER}.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate } from '../middleware/auth.middleware';
// import { create${RESOURCE_UPPER}Schema, update${RESOURCE_UPPER}Schema, paginationSchema } from '@gallery-fotoatelier/shared';

const router = Router();

// Public
router.get('/', /* validate({ query: paginationSchema }), */ ${RESOURCE_LOWER}Controller.list);
router.get('/:id', ${RESOURCE_LOWER}Controller.getById);

// Authenticated
router.post('/', authenticate, /* validate({ body: create${RESOURCE_UPPER}Schema }), */ ${RESOURCE_LOWER}Controller.create);
router.patch('/:id', authenticate, /* validate({ body: update${RESOURCE_UPPER}Schema }), */ ${RESOURCE_LOWER}Controller.update);
router.delete('/:id', authenticate, ${RESOURCE_LOWER}Controller.remove);

export { router as ${RESOURCE_LOWER}Routes };
EOF

# ============================================================================
# CONTROLLER
# ============================================================================
log "Creating controller..."
cat > "$API_DIR/controllers/${RESOURCE_LOWER}.controller.ts" << EOF
import { Request, Response } from 'express';
import { ${RESOURCE_LOWER}Service } from '../services/${RESOURCE_LOWER}.service';
// import { sendSuccess, sendCreated, sendNoContent } from '@gallery-fotoatelier/shared';

class ${RESOURCE_UPPER}Controller {
  async list(req: Request, res: Response): Promise<void> {
    const { page = 1, limit = 20 } = req.query as { page?: number; limit?: number };
    const result = await ${RESOURCE_LOWER}Service.list({ page: Number(page), limit: Number(limit) });
    res.json({ success: true, data: result.data, meta: result.meta });
  }

  async getById(req: Request, res: Response): Promise<void> {
    const item = await ${RESOURCE_LOWER}Service.getById(req.params.id!);
    res.json({ success: true, data: item });
  }

  async create(req: Request, res: Response): Promise<void> {
    const item = await ${RESOURCE_LOWER}Service.create(req.body);
    res.status(201).json({ success: true, data: item });
  }

  async update(req: Request, res: Response): Promise<void> {
    const item = await ${RESOURCE_LOWER}Service.update(req.params.id!, req.body);
    res.json({ success: true, data: item });
  }

  async remove(req: Request, res: Response): Promise<void> {
    await ${RESOURCE_LOWER}Service.remove(req.params.id!);
    res.status(204).send();
  }
}

export const ${RESOURCE_LOWER}Controller = new ${RESOURCE_UPPER}Controller();
EOF

# ============================================================================
# SERVICE
# ============================================================================
log "Creating service..."
cat > "$API_DIR/services/${RESOURCE_LOWER}.service.ts" << EOF
// import { ${RESOURCE_UPPER}Model } from '@gallery-fotoatelier/database';
// import { NotFoundError } from '@gallery-fotoatelier/shared';

interface PaginationParams {
  page: number;
  limit: number;
}

class ${RESOURCE_UPPER}Service {
  async list(params: PaginationParams) {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    // TODO: Replace with real model query
    // const [data, total] = await Promise.all([
    //   ${RESOURCE_UPPER}Model.find().skip(skip).limit(limit).lean(),
    //   ${RESOURCE_UPPER}Model.countDocuments(),
    // ]);

    const data: unknown[] = [];
    const total = 0;

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getById(id: string) {
    // TODO: Replace with real model query
    // const item = await ${RESOURCE_UPPER}Model.findById(id).lean();
    // if (!item) throw new NotFoundError('${RESOURCE_UPPER}', id);
    // return item;
    return { id };
  }

  async create(data: Record<string, unknown>) {
    // TODO: Replace with real model create
    // return ${RESOURCE_UPPER}Model.create(data);
    return { ...data, id: 'generated-id' };
  }

  async update(id: string, data: Record<string, unknown>) {
    // TODO: Replace with real model update
    // const item = await ${RESOURCE_UPPER}Model.findByIdAndUpdate(id, data, { new: true }).lean();
    // if (!item) throw new NotFoundError('${RESOURCE_UPPER}', id);
    // return item;
    return { id, ...data };
  }

  async remove(id: string): Promise<void> {
    // TODO: Replace with real model delete
    // const item = await ${RESOURCE_UPPER}Model.findByIdAndDelete(id);
    // if (!item) throw new NotFoundError('${RESOURCE_UPPER}', id);
  }
}

export const ${RESOURCE_LOWER}Service = new ${RESOURCE_UPPER}Service();
EOF

# ============================================================================
# TEST
# ============================================================================
log "Creating integration test..."
cat > "$API_DIR/__tests__/integration/${RESOURCE_LOWER}.test.ts" << EOF
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
// import supertest from 'supertest';
// import { app } from '../../app';
// import { ${RESOURCE_UPPER}Factory } from '../factories/${RESOURCE_LOWER}.factory';
// import { createAuthenticatedUser } from '../factories/auth.helper';

describe('${RESOURCE_UPPER} API', () => {
  // let authToken: string;

  // beforeAll(async () => {
  //   const { accessToken } = await createAuthenticatedUser();
  //   authToken = accessToken;
  // });

  describe('GET /api/v1/${RESOURCE_LOWER}s', () => {
    it('should return paginated list', async () => {
      // const res = await supertest(app)
      //   .get('/api/v1/${RESOURCE_LOWER}s')
      //   .expect(200);
      //
      // expect(res.body.success).toBe(true);
      // expect(res.body.data).toBeInstanceOf(Array);
      // expect(res.body.meta).toHaveProperty('page');
      // expect(res.body.meta).toHaveProperty('total');
      expect(true).toBe(true); // TODO: implement
    });

    it('should respect pagination params', async () => {
      // TODO: Create 5 items, request page 1 limit 2, verify
      expect(true).toBe(true);
    });
  });

  describe('GET /api/v1/${RESOURCE_LOWER}s/:id', () => {
    it('should return item by id', async () => {
      // TODO: Create item, fetch by id, verify
      expect(true).toBe(true);
    });

    it('should return 404 for non-existent id', async () => {
      // TODO: Request invalid id, expect 404
      expect(true).toBe(true);
    });
  });

  describe('POST /api/v1/${RESOURCE_LOWER}s', () => {
    it('should create with valid data', async () => {
      // TODO: Post valid data with auth, expect 201
      expect(true).toBe(true);
    });

    it('should return 400 for invalid data', async () => {
      // TODO: Post empty body, expect 400 with validation details
      expect(true).toBe(true);
    });

    it('should return 401 without auth', async () => {
      // TODO: Post without token, expect 401
      expect(true).toBe(true);
    });
  });

  describe('PATCH /api/v1/${RESOURCE_LOWER}s/:id', () => {
    it('should update with valid data', async () => {
      // TODO: Update item, verify changes
      expect(true).toBe(true);
    });

    it('should return 404 for non-existent id', async () => {
      expect(true).toBe(true);
    });
  });

  describe('DELETE /api/v1/${RESOURCE_LOWER}s/:id', () => {
    it('should delete existing item', async () => {
      // TODO: Delete item, expect 204, verify gone
      expect(true).toBe(true);
    });

    it('should return 401 without auth', async () => {
      expect(true).toBe(true);
    });
  });
});
EOF

# ============================================================================
# FACTORY
# ============================================================================
log "Creating test factory..."
cat > "$API_DIR/__tests__/factories/${RESOURCE_LOWER}.factory.ts" << EOF
// import { createFactory } from './base.factory';
// import { ${RESOURCE_UPPER}Model } from '@gallery-fotoatelier/database';

// export const ${RESOURCE_UPPER}Factory = createFactory({
//   model: ${RESOURCE_UPPER}Model,
//   defaults: () => ({
//     name: \`Test ${RESOURCE_UPPER} \${Date.now()}\`,
//     // Add default fields matching your model
//   }),
// });
EOF

success "All files created for: $RESOURCE_LOWER"

echo ""
echo "Generated files:"
echo "  $API_DIR/routes/${RESOURCE_LOWER}.routes.ts"
echo "  $API_DIR/controllers/${RESOURCE_LOWER}.controller.ts"
echo "  $API_DIR/services/${RESOURCE_LOWER}.service.ts"
echo "  $API_DIR/__tests__/integration/${RESOURCE_LOWER}.test.ts"
echo "  $API_DIR/__tests__/factories/${RESOURCE_LOWER}.factory.ts"
echo ""
echo "Next: Add route to app.ts and replace TODO placeholders with real model queries"
echo ""

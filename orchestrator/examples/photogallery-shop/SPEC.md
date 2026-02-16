# PhotoGallery Shop — Full Backend Specification

## Project Overview

Production-grade **photo gallery e-commerce platform** backend. Photographers upload and sell digital photos and physical prints. Customers browse, search, purchase, and download. Admin manages everything.

**This is NOT a toy project.** Build it like a real startup backend that handles money, user data, and file storage.

---

## Tech Stack (Mandatory)

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ with TypeScript (strict mode) |
| Framework | Express.js with express-async-errors |
| Database | MongoDB 7+ with Mongoose ODM |
| Cache | Redis 7+ |
| File Storage | MinIO (S3-compatible, self-hosted) |
| Image Processing | Sharp |
| Authentication | JWT (access + refresh tokens) + bcrypt |
| Validation | Zod schemas (shared between routes and mongoose) |
| Testing | Vitest + Supertest + MongoDB Memory Server + Testcontainers |
| E2E / Integration | Playwright for admin panel API flows |
| Queue | BullMQ (Redis-backed) for async jobs |
| Logging | Pino structured logging |
| Docs | Swagger/OpenAPI auto-generated |
| Containerization | Docker + Docker Compose |
| Monorepo | Turborepo with pnpm workspaces |

---

## Monorepo Structure

```
photogallery-shop/
├── turbo.json
├── pnpm-workspace.yaml
├── docker-compose.yml
├── docker-compose.test.yml
├── .env.example
├── .env.test
├── packages/
│   ├── shared/                    # Shared package
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── types/             # Shared TypeScript interfaces & enums
│   │       │   ├── user.types.ts
│   │       │   ├── photo.types.ts
│   │       │   ├── order.types.ts
│   │       │   ├── category.types.ts
│   │       │   └── analytics.types.ts
│   │       ├── validators/        # Zod schemas (reused everywhere)
│   │       │   ├── user.validator.ts
│   │       │   ├── photo.validator.ts
│   │       │   ├── order.validator.ts
│   │       │   ├── category.validator.ts
│   │       │   └── common.validator.ts
│   │       ├── constants/         # Enums, roles, statuses, config constants
│   │       │   ├── roles.ts
│   │       │   ├── order-status.ts
│   │       │   ├── photo-status.ts
│   │       │   └── permissions.ts
│   │       └── utils/             # Pure utility functions
│   │           ├── slug.ts
│   │           ├── pagination.ts
│   │           └── price.ts
│   │
│   ├── database/                  # Database package
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── connection.ts      # MongoDB connection with retry logic
│   │       ├── models/
│   │       │   ├── User.model.ts
│   │       │   ├── Photo.model.ts
│   │       │   ├── Category.model.ts
│   │       │   ├── Order.model.ts
│   │       │   ├── Cart.model.ts
│   │       │   ├── Review.model.ts
│   │       │   ├── Watermark.model.ts
│   │       │   ├── License.model.ts
│   │       │   ├── Coupon.model.ts
│   │       │   ├── AuditLog.model.ts
│   │       │   └── Analytics.model.ts
│   │       ├── seeds/             # Seed data for development
│   │       │   ├── admin.seed.ts
│   │       │   ├── categories.seed.ts
│   │       │   └── demo-photos.seed.ts
│   │       └── migrations/        # Data migration scripts
│   │
│   └── queue/                     # Job queue package
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── connection.ts      # BullMQ Redis connection
│           ├── queues/
│           │   ├── image-processing.queue.ts
│           │   ├── email.queue.ts
│           │   ├── analytics.queue.ts
│           │   └── cleanup.queue.ts
│           └── workers/
│               ├── image-processing.worker.ts  # Resize, watermark, thumbnails
│               ├── email.worker.ts             # Transactional emails
│               ├── analytics.worker.ts         # Aggregate analytics data
│               └── cleanup.worker.ts           # Remove expired carts, temp files
│
├── apps/
│   ├── api/                       # Main customer-facing API
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── vitest.config.ts
│   │   └── src/
│   │       ├── app.ts             # Express app setup (no listen)
│   │       ├── server.ts          # Server entry point (listen)
│   │       ├── config/
│   │       │   ├── env.ts         # Zod-validated environment variables
│   │       │   ├── cors.ts
│   │       │   └── rate-limit.ts
│   │       ├── middleware/
│   │       │   ├── auth.middleware.ts
│   │       │   ├── validate.middleware.ts    # Generic Zod validation middleware
│   │       │   ├── upload.middleware.ts      # Multer config for photos
│   │       │   ├── rate-limit.middleware.ts
│   │       │   ├── error-handler.middleware.ts
│   │       │   ├── request-id.middleware.ts
│   │       │   └── logger.middleware.ts
│   │       ├── routes/
│   │       │   ├── auth.routes.ts
│   │       │   ├── user.routes.ts
│   │       │   ├── photo.routes.ts
│   │       │   ├── category.routes.ts
│   │       │   ├── cart.routes.ts
│   │       │   ├── order.routes.ts
│   │       │   ├── review.routes.ts
│   │       │   ├── search.routes.ts
│   │       │   └── webhook.routes.ts
│   │       ├── controllers/
│   │       │   ├── auth.controller.ts
│   │       │   ├── user.controller.ts
│   │       │   ├── photo.controller.ts
│   │       │   ├── category.controller.ts
│   │       │   ├── cart.controller.ts
│   │       │   ├── order.controller.ts
│   │       │   ├── review.controller.ts
│   │       │   └── search.controller.ts
│   │       ├── services/
│   │       │   ├── auth.service.ts
│   │       │   ├── user.service.ts
│   │       │   ├── photo.service.ts
│   │       │   ├── category.service.ts
│   │       │   ├── cart.service.ts
│   │       │   ├── order.service.ts
│   │       │   ├── review.service.ts
│   │       │   ├── search.service.ts
│   │       │   ├── storage.service.ts        # MinIO abstraction
│   │       │   ├── image.service.ts          # Sharp image processing
│   │       │   └── payment.service.ts        # Stripe integration stub
│   │       └── __tests__/
│   │           ├── setup.ts                  # Test setup with MongoDB Memory Server
│   │           ├── factories/                # Test data factories
│   │           │   ├── user.factory.ts
│   │           │   ├── photo.factory.ts
│   │           │   ├── order.factory.ts
│   │           │   └── category.factory.ts
│   │           ├── unit/
│   │           │   ├── services/
│   │           │   └── utils/
│   │           └── integration/
│   │               ├── auth.test.ts
│   │               ├── photos.test.ts
│   │               ├── categories.test.ts
│   │               ├── cart.test.ts
│   │               ├── orders.test.ts
│   │               ├── reviews.test.ts
│   │               └── search.test.ts
│   │
│   ├── admin-api/                 # Admin panel API
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── vitest.config.ts
│   │   └── src/
│   │       ├── app.ts
│   │       ├── server.ts
│   │       ├── config/
│   │       │   └── env.ts
│   │       ├── middleware/
│   │       │   ├── admin-auth.middleware.ts   # Admin-only JWT verification
│   │       │   ├── rbac.middleware.ts         # Role-based access control
│   │       │   ├── audit-log.middleware.ts    # Log all admin actions
│   │       │   └── error-handler.middleware.ts
│   │       ├── routes/
│   │       │   ├── dashboard.routes.ts
│   │       │   ├── users.routes.ts
│   │       │   ├── photos.routes.ts
│   │       │   ├── categories.routes.ts
│   │       │   ├── orders.routes.ts
│   │       │   ├── coupons.routes.ts
│   │       │   ├── analytics.routes.ts
│   │       │   ├── settings.routes.ts
│   │       │   └── audit-log.routes.ts
│   │       ├── controllers/
│   │       │   ├── dashboard.controller.ts
│   │       │   ├── users.controller.ts
│   │       │   ├── photos.controller.ts
│   │       │   ├── categories.controller.ts
│   │       │   ├── orders.controller.ts
│   │       │   ├── coupons.controller.ts
│   │       │   ├── analytics.controller.ts
│   │       │   └── audit-log.controller.ts
│   │       ├── services/
│   │       │   ├── dashboard.service.ts      # Aggregated stats
│   │       │   ├── analytics.service.ts      # Revenue, sales, user analytics
│   │       │   └── export.service.ts         # CSV/JSON data export
│   │       └── __tests__/
│   │           ├── setup.ts
│   │           ├── integration/
│   │           │   ├── dashboard.test.ts
│   │           │   ├── user-management.test.ts
│   │           │   ├── photo-management.test.ts
│   │           │   ├── order-management.test.ts
│   │           │   ├── coupon-management.test.ts
│   │           │   └── analytics.test.ts
│   │           └── e2e/
│   │               └── admin-workflows.test.ts
│   │
│   └── worker/                    # Background job processor
│       ├── package.json
│       ├── tsconfig.json
│       ├── Dockerfile
│       └── src/
│           ├── index.ts           # Start all workers
│           └── config/
│               └── env.ts
│
├── e2e/                           # End-to-end API tests with Playwright
│   ├── package.json
│   ├── playwright.config.ts
│   └── tests/
│       ├── customer-purchase-flow.spec.ts
│       ├── admin-photo-management.spec.ts
│       ├── admin-order-management.spec.ts
│       ├── search-and-filter.spec.ts
│       └── concurrent-cart-operations.spec.ts
│
└── scripts/
    ├── seed.ts                    # Run all seeds
    ├── setup-minio.ts             # Create buckets, set policies
    └── health-check.ts            # Verify all services running
```

---

## Data Models (MongoDB Schemas)

### User
```typescript
{
  _id: ObjectId,
  email: string,                   // unique, lowercase, trimmed
  passwordHash: string,
  firstName: string,
  lastName: string,
  role: 'customer' | 'photographer' | 'admin' | 'superadmin',
  avatar?: string,                 // MinIO URL
  isEmailVerified: boolean,
  isActive: boolean,               // soft-disable accounts
  lastLoginAt?: Date,
  refreshTokens: [{
    token: string,
    expiresAt: Date,
    userAgent: string,
    ip: string
  }],
  photographer?: {                 // only for photographer role
    bio: string,
    portfolio: string,
    commission: number,            // percentage (0-100)
    payoutDetails: {
      method: 'bank' | 'paypal',
      details: string              // encrypted
    },
    totalSales: number,
    totalRevenue: number
  },
  preferences: {
    currency: string,
    notifications: {
      email: boolean,
      orderUpdates: boolean,
      promotions: boolean
    }
  },
  createdAt: Date,
  updatedAt: Date
}

// Indexes: email (unique), role, isActive, createdAt
```

### Photo
```typescript
{
  _id: ObjectId,
  title: string,                   // 3-200 chars
  slug: string,                    // unique, auto-generated from title
  description: string,             // 10-5000 chars, supports markdown
  photographer: ObjectId,          // ref: User
  category: ObjectId,              // ref: Category
  tags: string[],                  // max 20 tags, lowercase, trimmed
  
  // Files stored in MinIO
  files: {
    original: {                    // full resolution, never served directly
      key: string,                 // MinIO object key
      width: number,
      height: number,
      size: number,                // bytes
      format: string               // jpg, png, tiff, raw
    },
    watermarked: {                 // preview version with watermark
      key: string,
      width: number,
      height: number
    },
    thumbnails: {
      small: { key: string, width: 300, height: number },   // gallery grid
      medium: { key: string, width: 800, height: number },  // detail page
      large: { key: string, width: 1600, height: number }   // lightbox
    }
  },
  
  // EXIF data extracted from original
  exif: {
    camera?: string,
    lens?: string,
    focalLength?: string,
    aperture?: string,
    shutterSpeed?: string,
    iso?: number,
    dateTaken?: Date,
    gps?: {
      latitude: number,
      longitude: number
    }
  },
  
  // Pricing
  pricing: {
    digital: {                     // digital download
      standard: number,            // web resolution (2000px)
      high: number,                // full resolution
      commercial: number           // commercial license
    },
    prints?: {                     // physical prints (optional)
      sizes: [{
        name: string,              // "8x10", "16x20", "24x36"
        price: number,
        available: boolean
      }]
    }
  },
  
  // License types available
  licenses: [{
    type: 'personal' | 'editorial' | 'commercial' | 'exclusive',
    price: number,
    description: string,
    maxUses?: number
  }],
  
  // Metadata
  status: 'draft' | 'pending_review' | 'published' | 'rejected' | 'archived',
  rejectionReason?: string,
  isFeatured: boolean,
  isExclusive: boolean,            // only one buyer can purchase
  exclusiveBuyer?: ObjectId,
  
  // Stats
  stats: {
    views: number,
    downloads: number,
    favorites: number,
    cartAdds: number,
    purchases: number,
    revenue: number
  },
  
  // Collections/Albums
  collections: string[],
  
  createdAt: Date,
  updatedAt: Date,
  publishedAt?: Date
}

// Indexes: slug (unique), photographer, category, tags, status,
//          isFeatured, pricing.digital.standard, publishedAt,
//          text index on { title, description, tags } for search
```

### Category
```typescript
{
  _id: ObjectId,
  name: string,                    // unique
  slug: string,                    // unique, auto-generated
  description: string,
  parent?: ObjectId,               // ref: Category (nested categories)
  ancestors: ObjectId[],           // materialized path for fast lookups
  image?: string,                  // MinIO URL
  icon?: string,                   // icon identifier
  displayOrder: number,
  isActive: boolean,
  photoCount: number,              // denormalized, updated via hooks
  metadata: {
    seoTitle?: string,
    seoDescription?: string
  },
  createdAt: Date,
  updatedAt: Date
}

// Indexes: slug (unique), parent, ancestors, isActive, displayOrder
```

### Order
```typescript
{
  _id: ObjectId,
  orderNumber: string,             // unique, human-readable (PG-20240115-XXXX)
  customer: ObjectId,              // ref: User
  
  items: [{
    photo: ObjectId,               // ref: Photo
    type: 'digital' | 'print',
    resolution: 'standard' | 'high' | 'commercial',
    license: 'personal' | 'editorial' | 'commercial' | 'exclusive',
    printSize?: string,            // "8x10" etc
    quantity: number,
    unitPrice: number,
    total: number,
    
    // Download tracking
    downloadUrl?: string,          // presigned MinIO URL
    downloadExpiry?: Date,
    downloadCount: number,
    maxDownloads: number           // default 5
  }],
  
  // Pricing breakdown
  subtotal: number,
  discount: {
    coupon?: ObjectId,             // ref: Coupon
    code?: string,
    type: 'percentage' | 'fixed',
    amount: number
  },
  tax: number,
  total: number,
  currency: string,                // ISO 4217
  
  // Payment
  payment: {
    provider: 'stripe',
    paymentIntentId: string,
    status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded' | 'partially_refunded',
    paidAt?: Date,
    refundedAt?: Date,
    refundAmount?: number,
    refundReason?: string
  },
  
  // For print orders
  shipping?: {
    address: {
      line1: string,
      line2?: string,
      city: string,
      state: string,
      postalCode: string,
      country: string
    },
    method: 'standard' | 'express',
    cost: number,
    trackingNumber?: string,
    estimatedDelivery?: Date,
    shippedAt?: Date,
    deliveredAt?: Date
  },
  
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'refunded',
  
  // Photographer payouts
  payouts: [{
    photographer: ObjectId,
    amount: number,
    commission: number,
    status: 'pending' | 'processing' | 'paid',
    paidAt?: Date
  }],
  
  notes?: string,                  // admin notes
  createdAt: Date,
  updatedAt: Date
}

// Indexes: orderNumber (unique), customer, status, createdAt,
//          payment.status, items.photo
```

### Cart
```typescript
{
  _id: ObjectId,
  user: ObjectId,                  // ref: User (unique)
  items: [{
    photo: ObjectId,
    type: 'digital' | 'print',
    resolution: 'standard' | 'high' | 'commercial',
    license: 'personal' | 'editorial' | 'commercial' | 'exclusive',
    printSize?: string,
    quantity: number,
    addedAt: Date
  }],
  coupon?: {
    code: string,
    discount: number
  },
  expiresAt: Date,                 // auto-cleanup after 30 days
  createdAt: Date,
  updatedAt: Date
}

// Indexes: user (unique), expiresAt (TTL)
```

### Review
```typescript
{
  _id: ObjectId,
  photo: ObjectId,                 // ref: Photo
  user: ObjectId,                  // ref: User
  order: ObjectId,                 // ref: Order (must have purchased)
  rating: number,                  // 1-5
  title?: string,
  comment?: string,                // 10-2000 chars
  isVerifiedPurchase: boolean,     // auto-set
  isApproved: boolean,             // admin moderation
  adminNote?: string,
  helpfulVotes: number,
  reportCount: number,
  createdAt: Date,
  updatedAt: Date
}

// Indexes: photo + user (unique compound), photo, rating, isApproved
```

### Coupon
```typescript
{
  _id: ObjectId,
  code: string,                    // unique, uppercase
  description: string,
  type: 'percentage' | 'fixed',
  value: number,                   // percentage (0-100) or fixed amount
  minOrderAmount?: number,
  maxDiscount?: number,            // cap for percentage discounts
  applicableCategories?: ObjectId[],
  applicablePhotographers?: ObjectId[],
  usageLimit?: number,             // total uses allowed
  usageCount: number,
  perUserLimit: number,            // default 1
  usedBy: [{ user: ObjectId, usedAt: Date, order: ObjectId }],
  validFrom: Date,
  validUntil: Date,
  isActive: boolean,
  createdAt: Date,
  updatedAt: Date
}

// Indexes: code (unique), isActive, validFrom, validUntil
```

### AuditLog
```typescript
{
  _id: ObjectId,
  actor: ObjectId,                 // ref: User (admin who did it)
  action: string,                  // 'photo.approve', 'order.refund', etc.
  resource: string,                // 'photo', 'order', 'user', etc.
  resourceId: ObjectId,
  changes: {
    before: Record<string, any>,
    after: Record<string, any>
  },
  ip: string,
  userAgent: string,
  createdAt: Date
}

// Indexes: actor, action, resource, resourceId, createdAt
// TTL: 365 days
```

### License (purchased licenses tracking)
```typescript
{
  _id: ObjectId,
  photo: ObjectId,
  buyer: ObjectId,
  order: ObjectId,
  type: 'personal' | 'editorial' | 'commercial' | 'exclusive',
  maxUses: number,
  currentUses: number,
  validFrom: Date,
  validUntil?: Date,              // null = perpetual
  isActive: boolean,
  createdAt: Date
}

// Indexes: photo + buyer (compound), buyer, isActive
```

---

## API Endpoints

### Customer API (port 3000)

#### Auth
```
POST   /api/v1/auth/register          - Register new account
POST   /api/v1/auth/login             - Login (returns access + refresh tokens)
POST   /api/v1/auth/refresh           - Refresh access token
POST   /api/v1/auth/logout            - Logout (invalidate refresh token)
POST   /api/v1/auth/logout-all        - Logout all sessions
POST   /api/v1/auth/forgot-password   - Send password reset email
POST   /api/v1/auth/reset-password    - Reset password with token
POST   /api/v1/auth/verify-email      - Verify email with token
```

#### Users
```
GET    /api/v1/users/me               - Get current user profile
PATCH  /api/v1/users/me               - Update profile
PATCH  /api/v1/users/me/password      - Change password
DELETE /api/v1/users/me               - Delete account (soft delete)
GET    /api/v1/users/me/orders        - My order history
GET    /api/v1/users/me/downloads     - My purchased downloads
GET    /api/v1/users/me/favorites     - My favorited photos
```

#### Photos
```
GET    /api/v1/photos                  - List photos (paginated, filterable)
GET    /api/v1/photos/:slug            - Get photo details
GET    /api/v1/photos/:id/download     - Download purchased photo (auth required)
POST   /api/v1/photos/:id/favorite     - Toggle favorite
GET    /api/v1/photos/featured         - Get featured photos
GET    /api/v1/photos/new              - Recently published
GET    /api/v1/photos/popular          - Most purchased/viewed
```

#### Photographer (authenticated, photographer role)
```
POST   /api/v1/photographer/photos           - Upload new photo
PATCH  /api/v1/photographer/photos/:id       - Edit own photo
DELETE /api/v1/photographer/photos/:id       - Delete own photo
GET    /api/v1/photographer/photos           - List own photos
GET    /api/v1/photographer/stats            - Own sales stats
GET    /api/v1/photographer/payouts          - Payout history
```

#### Categories
```
GET    /api/v1/categories              - List all categories (tree structure)
GET    /api/v1/categories/:slug        - Category details with photo count
GET    /api/v1/categories/:slug/photos - Photos in category (paginated)
```

#### Cart
```
GET    /api/v1/cart                    - Get current cart
POST   /api/v1/cart/items              - Add item to cart
PATCH  /api/v1/cart/items/:itemId      - Update cart item
DELETE /api/v1/cart/items/:itemId      - Remove from cart
DELETE /api/v1/cart                    - Clear cart
POST   /api/v1/cart/coupon             - Apply coupon
DELETE /api/v1/cart/coupon             - Remove coupon
```

#### Orders
```
POST   /api/v1/orders                  - Create order from cart
GET    /api/v1/orders/:id              - Get order details
POST   /api/v1/orders/:id/pay          - Process payment
GET    /api/v1/orders/:id/invoice      - Get invoice PDF
```

#### Reviews
```
POST   /api/v1/photos/:id/reviews      - Add review (must have purchased)
GET    /api/v1/photos/:id/reviews      - Get photo reviews (paginated)
PATCH  /api/v1/reviews/:id             - Edit own review
DELETE /api/v1/reviews/:id             - Delete own review
POST   /api/v1/reviews/:id/helpful     - Vote review as helpful
```

#### Search
```
GET    /api/v1/search                  - Full-text search with filters
GET    /api/v1/search/suggest          - Autocomplete suggestions
GET    /api/v1/search/similar/:id      - Similar photos
```

#### Webhooks
```
POST   /api/v1/webhooks/stripe         - Stripe payment webhooks
```

---

### Admin API (port 3001)

#### Dashboard
```
GET    /api/v1/admin/dashboard         - Overview stats (revenue, orders, users, photos)
GET    /api/v1/admin/dashboard/revenue  - Revenue chart data (daily/weekly/monthly)
GET    /api/v1/admin/dashboard/top-photos     - Best selling photos
GET    /api/v1/admin/dashboard/top-photographers - Top earners
```

#### User Management
```
GET    /api/v1/admin/users             - List users (paginated, filterable by role/status)
GET    /api/v1/admin/users/:id         - User details with order history
PATCH  /api/v1/admin/users/:id         - Update user (role, status)
POST   /api/v1/admin/users/:id/ban     - Ban user
POST   /api/v1/admin/users/:id/unban   - Unban user
DELETE /api/v1/admin/users/:id         - Hard delete (superadmin only)
```

#### Photo Management
```
GET    /api/v1/admin/photos            - List all photos (filterable by status)
GET    /api/v1/admin/photos/pending    - Photos pending review
PATCH  /api/v1/admin/photos/:id        - Update photo details
POST   /api/v1/admin/photos/:id/approve  - Approve photo
POST   /api/v1/admin/photos/:id/reject   - Reject photo with reason
POST   /api/v1/admin/photos/:id/feature  - Toggle featured status
DELETE /api/v1/admin/photos/:id        - Hard delete photo + files
POST   /api/v1/admin/photos/bulk-approve - Bulk approve photos
POST   /api/v1/admin/photos/bulk-reject  - Bulk reject photos
```

#### Category Management
```
GET    /api/v1/admin/categories        - List all (including inactive)
POST   /api/v1/admin/categories        - Create category
PATCH  /api/v1/admin/categories/:id    - Update category
DELETE /api/v1/admin/categories/:id    - Delete (fails if has photos)
PATCH  /api/v1/admin/categories/reorder - Reorder categories
```

#### Order Management
```
GET    /api/v1/admin/orders            - List all orders (filterable)
GET    /api/v1/admin/orders/:id        - Order details
PATCH  /api/v1/admin/orders/:id/status - Update order status
POST   /api/v1/admin/orders/:id/refund - Process refund (full/partial)
POST   /api/v1/admin/orders/:id/note   - Add admin note
GET    /api/v1/admin/orders/export     - Export orders CSV
```

#### Coupon Management
```
GET    /api/v1/admin/coupons           - List coupons
POST   /api/v1/admin/coupons           - Create coupon
PATCH  /api/v1/admin/coupons/:id       - Update coupon
DELETE /api/v1/admin/coupons/:id       - Delete coupon
GET    /api/v1/admin/coupons/:id/usage - Coupon usage stats
```

#### Analytics
```
GET    /api/v1/admin/analytics/sales          - Sales analytics (period, groupBy)
GET    /api/v1/admin/analytics/revenue        - Revenue breakdown
GET    /api/v1/admin/analytics/users          - User growth, retention
GET    /api/v1/admin/analytics/photos         - Photo performance metrics
GET    /api/v1/admin/analytics/categories     - Category performance
GET    /api/v1/admin/analytics/photographers  - Photographer rankings
GET    /api/v1/admin/analytics/search-terms   - Popular search terms
GET    /api/v1/admin/analytics/export         - Export analytics data
```

#### Settings
```
GET    /api/v1/admin/settings          - Get all settings
PATCH  /api/v1/admin/settings          - Update settings
GET    /api/v1/admin/settings/watermark - Get watermark config
PATCH  /api/v1/admin/settings/watermark - Update watermark
```

#### Audit Log
```
GET    /api/v1/admin/audit-logs        - List audit logs (filterable)
GET    /api/v1/admin/audit-logs/:id    - Log details
```

---

## Validation Rules (Zod Schemas)

### Every request MUST be validated. No exceptions.

```typescript
// User Registration
{
  email: z.string().email().toLowerCase().trim().max(255),
  password: z.string().min(8).max(128)
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[a-z]/, 'Must contain lowercase')
    .regex(/[0-9]/, 'Must contain number')
    .regex(/[^A-Za-z0-9]/, 'Must contain special character'),
  firstName: z.string().trim().min(1).max(50),
  lastName: z.string().trim().min(1).max(50),
}

// Photo Upload
{
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(5000),
  category: z.string().regex(/^[a-f\d]{24}$/i), // valid ObjectId
  tags: z.array(z.string().trim().toLowerCase().max(30)).max(20),
  pricing: z.object({
    digital: z.object({
      standard: z.number().positive().max(10000),
      high: z.number().positive().max(50000),
      commercial: z.number().positive().max(100000),
    }),
    prints: z.array(z.object({
      name: z.string(),
      price: z.number().positive(),
    })).optional(),
  }),
  licenses: z.array(z.object({
    type: z.enum(['personal', 'editorial', 'commercial', 'exclusive']),
    price: z.number().positive(),
  })).min(1),
}

// Pagination (reusable)
{
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(['newest', 'oldest', 'price_asc', 'price_desc', 'popular', 'rating']).default('newest'),
}

// Search
{
  q: z.string().trim().min(1).max(200),
  category: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().positive().optional(),
  orientation: z.enum(['landscape', 'portrait', 'square']).optional(),
  color: z.string().optional(),          // dominant color filter
  photographer: z.string().optional(),
  license: z.enum(['personal', 'editorial', 'commercial', 'exclusive']).optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
}

// Order Creation
{
  items: z.array(z.object({
    photo: z.string().regex(/^[a-f\d]{24}$/i),
    type: z.enum(['digital', 'print']),
    resolution: z.enum(['standard', 'high', 'commercial']).optional(),
    license: z.enum(['personal', 'editorial', 'commercial', 'exclusive']),
    printSize: z.string().optional(),
    quantity: z.number().int().positive().max(100),
  })).min(1).max(50),
  shipping: z.object({ ... }).optional(),  // required if any print items
  couponCode: z.string().optional(),
}
```

---

## Business Logic Rules

### Photo Upload Flow
1. Photographer uploads original file (max 50MB, formats: jpg, png, tiff, raw)
2. System validates file type and dimensions (min 2000x2000)
3. Extract EXIF data and store
4. Queue image processing job:
   - Generate watermarked preview (diagonal text watermark)
   - Generate thumbnails (300px, 800px, 1600px wide)
   - Store all versions in MinIO with structured keys: `photos/{userId}/{photoId}/{version}.{ext}`
5. Set status to `pending_review`
6. Admin reviews and approves/rejects

### Purchase Flow
1. Customer adds items to cart
2. Cart validates: photo exists, is published, pricing matches, stock (exclusive) available
3. Customer creates order from cart
4. System calculates totals with coupon if applied
5. Customer pays via Stripe
6. On successful payment:
   - Update order status
   - Generate presigned download URLs (valid 72 hours, max 5 downloads)
   - Create License records
   - Update photo stats
   - Calculate and record photographer payouts
   - Send confirmation email
   - Clear cart

### Search Logic
1. MongoDB text index on title + description + tags
2. Boost recently published photos
3. Boost featured photos
4. Filter by category, price range, orientation, license type
5. Cache popular search results in Redis (TTL 5 minutes)

### Commission/Payout Logic
- Each photographer has a commission rate (default 70% to photographer)
- On order completion, calculate payout per photographer
- Track payout status: pending → processing → paid
- Admin can view and process payouts

---

## Security Requirements

1. **Rate Limiting**: 100 req/min for auth endpoints, 1000 req/min general, 10 req/min for photo upload
2. **Input Sanitization**: All string inputs sanitized (XSS prevention), MongoDB injection prevention
3. **File Upload Security**: 
   - Validate MIME type server-side (don't trust Content-Type header)
   - Check magic bytes
   - Strip EXIF GPS data from public-facing images (privacy)
   - Max 50MB per file
   - Virus scan (ClamAV integration point)
4. **Authentication**:
   - Access tokens: 15 minutes expiry
   - Refresh tokens: 7 days, stored hashed in DB
   - Rotate refresh tokens on use
   - Limit to 5 active sessions per user
5. **Authorization**: RBAC with middleware
6. **Helmet.js**: Security headers
7. **CORS**: Configurable origins
8. **Audit Trail**: All admin actions logged with before/after state

---

## Testing Requirements

### Unit Tests (Vitest)
- All service methods
- All validators
- All utility functions
- Price calculations
- Commission calculations
- Slug generation
- Pagination helpers
- Target: **90%+ code coverage** for services and validators

### Integration Tests (Vitest + Supertest + MongoDB Memory Server)
- All API endpoints
- Authentication flows (register → verify → login → refresh → logout)
- Full purchase flow (browse → cart → order → pay → download)
- Photo upload and processing flow
- Admin CRUD operations
- Search and filtering
- Coupon application and validation
- Error cases and edge cases
- Concurrent cart operations
- Rate limiting behavior

### E2E Tests (Playwright)
- Complete customer purchase journey via API calls
- Admin photo moderation workflow
- Admin order management and refund
- Search with complex filters
- Multi-user concurrent operations

### Test Patterns
```typescript
// Every test file follows this pattern:
describe('PhotoService', () => {
  beforeAll(async () => { /* connect to memory MongoDB */ });
  afterAll(async () => { /* disconnect */ });
  beforeEach(async () => { /* clear collections, seed base data */ });

  describe('createPhoto', () => {
    it('should create photo with valid data', async () => { ... });
    it('should reject invalid file type', async () => { ... });
    it('should reject too small dimensions', async () => { ... });
    it('should extract EXIF data', async () => { ... });
    it('should generate unique slug', async () => { ... });
    it('should handle duplicate title slug', async () => { ... });
    // ... more cases
  });
});
```

---

## Docker Setup

### docker-compose.yml
```yaml
services:
  # Main customer API
  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
    ports:
      - "3000:3000"
    depends_on:
      mongodb:
        condition: service_healthy
      redis:
        condition: service_healthy
      minio:
        condition: service_healthy
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongodb:27017/photogallery
      - REDIS_URL=redis://redis:6379
      - MINIO_ENDPOINT=minio
      - MINIO_PORT=9000
      - MINIO_ACCESS_KEY=${MINIO_ACCESS_KEY}
      - MINIO_SECRET_KEY=${MINIO_SECRET_KEY}
      - JWT_SECRET=${JWT_SECRET}
      - JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # Admin API
  admin-api:
    build:
      context: .
      dockerfile: apps/admin-api/Dockerfile
    ports:
      - "3001:3001"
    depends_on:
      mongodb:
        condition: service_healthy
      redis:
        condition: service_healthy
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongodb:27017/photogallery
      - REDIS_URL=redis://redis:6379
      - MINIO_ENDPOINT=minio
      - MINIO_PORT=9000
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # Background worker
  worker:
    build:
      context: .
      dockerfile: apps/worker/Dockerfile
    depends_on:
      mongodb:
        condition: service_healthy
      redis:
        condition: service_healthy
      minio:
        condition: service_healthy
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongodb:27017/photogallery
      - REDIS_URL=redis://redis:6379
      - MINIO_ENDPOINT=minio
      - MINIO_PORT=9000

  # MongoDB
  mongodb:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    healthcheck:
      test: echo 'db.runCommand("ping").ok' | mongosh --quiet
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # MinIO (S3-compatible storage)
  minio:
    image: minio/minio
    ports:
      - "9000:9000"
      - "9001:9001"   # Console
    volumes:
      - minio_data:/data
    environment:
      - MINIO_ROOT_USER=${MINIO_ACCESS_KEY}
      - MINIO_ROOT_PASSWORD=${MINIO_SECRET_KEY}
    command: server /data --console-address ":9001"
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/minio/health/live"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  mongodb_data:
  redis_data:
  minio_data:
```

### Dockerfile (each app)
```dockerfile
FROM node:20-alpine AS base
RUN corepack enable

FROM base AS builder
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm turbo build --filter=@photogallery/api

FROM base AS runner
WORKDIR /app
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/package.json .
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

---

## Environment Variables

```env
# Server
NODE_ENV=development
API_PORT=3000
ADMIN_API_PORT=3001

# MongoDB
MONGODB_URI=mongodb://localhost:27017/photogallery

# Redis
REDIS_URL=redis://localhost:6379

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=photogallery
MINIO_SECRET_KEY=photogallery123
MINIO_BUCKET_PHOTOS=photos
MINIO_BUCKET_AVATARS=avatars
MINIO_BUCKET_CATEGORIES=categories

# JWT
JWT_SECRET=your-secret-here
JWT_REFRESH_SECRET=your-refresh-secret-here
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email (future)
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=

# App
APP_NAME=PhotoGallery Shop
APP_URL=http://localhost:3000
ADMIN_URL=http://localhost:3001
MAX_UPLOAD_SIZE=52428800
WATERMARK_TEXT=PhotoGallery
DEFAULT_COMMISSION=70
```

---

## Acceptance Criteria

### MUST PASS before considering complete:

- [ ] All Docker services start with `docker-compose up` and pass health checks
- [ ] Admin can create categories (nested, with validation)
- [ ] Photographer can register, upload photo, see it pending review
- [ ] Admin can approve/reject photos
- [ ] Customer can browse, search, filter photos
- [ ] Customer can add to cart, apply coupon, create order
- [ ] Download URLs work for purchased digital photos
- [ ] Admin dashboard shows accurate stats
- [ ] Admin can view and manage all orders
- [ ] Admin can issue refunds
- [ ] Admin can manage coupons
- [ ] Analytics endpoints return correct aggregated data
- [ ] Audit log captures all admin actions
- [ ] All integration tests pass (>85% coverage)
- [ ] All E2E tests pass
- [ ] Rate limiting works correctly
- [ ] Invalid inputs return proper 400 errors with field-level details
- [ ] Unauthorized access returns 401/403 appropriately
- [ ] Application logs are structured JSON (Pino)
- [ ] No N+1 query problems (use populate wisely)
- [ ] Search returns relevant results with proper scoring

---

## Priority Execution Order

1. **Phase 1 — Foundation**: Monorepo setup, Docker, database connection, shared package (types, validators, constants)
2. **Phase 2 — Auth & Users**: Registration, login, JWT, RBAC middleware, user CRUD
3. **Phase 3 — Categories**: Full CRUD with nesting, validation, admin management
4. **Phase 4 — Photos**: Upload, MinIO storage, image processing, CRUD, admin review
5. **Phase 5 — Cart & Orders**: Cart management, order creation, payment stub, download URLs
6. **Phase 6 — Search & Reviews**: Full-text search, filters, review system
7. **Phase 7 — Admin Panel**: Dashboard, analytics, user/order management, audit logs
8. **Phase 8 — Coupons & Advanced**: Coupon system, bulk operations, export
9. **Phase 9 — Testing**: Unit tests, integration tests, E2E tests
10. **Phase 10 — Polish**: Error handling audit, security audit, performance check, documentation

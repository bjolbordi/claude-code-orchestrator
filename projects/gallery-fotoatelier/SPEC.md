# SPEC.md — Gallery Fotoatelier

## Project Overview

Gallery Fotoatelier is a premium photography gallery and art shop platform based in Tbilisi, Georgia. The platform replaces an existing Wix website with a modern, high-performance backend API powering a React frontend.

**Business**: Gallery Fotoatelier (est. 2020), 14 P. Ingorokva Street, Tbilisi, Georgia 0108.
**CEO/Founder**: Tornike Apridonidze.
**Mission**: Bridge Georgian and international photographers, fostering experimentation and storytelling through photography.

**Core Features**:
- Art gallery with photographer portfolios
- Online shop for fine art photography prints (framed/unframed)
- Exhibition and event management
- Art fairs & auctions history
- AI-powered art analysis (Gemini integration)
- Multi-language support (Georgian, English)
- Multi-currency (GEL, USD)
- Admin panel for full content management

**Tech Stack**: Node.js, Express, MongoDB, Redis, TypeScript, Vitest, Docker.
**Frontend**: React 18, Framer Motion, Three.js, Tailwind CSS (existing, separate repo).

---

## Roles & Permissions

| Role | Permissions |
|------|------------|
| `visitor` | Browse gallery, view artists, view exhibitions, browse shop, search |
| `buyer` | Register, login, save/follow artists, add to cart, purchase, view orders, manage profile |
| `admin` | Full CRUD on all entities, manage orders, manage languages, manage content, view analytics, manage team |
| `superadmin` | All admin + manage admins, system settings, audit log |

---

## Data Models

### User
```
{
  _id: ObjectId,
  email: string (unique, lowercase, trimmed),
  passwordHash: string,
  role: 'buyer' | 'admin' | 'superadmin',
  firstName: string,
  lastName: string,
  phone?: string,
  avatar?: string,
  language: 'ka' | 'en' (default: 'en'),
  currency: 'GEL' | 'USD' (default: 'USD'),
  savedArtworks: ObjectId[] (ref: Artwork),
  followedArtists: ObjectId[] (ref: Artist),
  refreshTokens: [{ token: string, expiresAt: Date, createdAt: Date }] (max 5),
  isEmailVerified: boolean (default: false),
  isActive: boolean (default: true),
  lastLoginAt?: Date,
  createdAt: Date,
  updatedAt: Date
}
Indexes: { email: 1 } (unique), { role: 1 }
```

### Artist
```
{
  _id: ObjectId,
  slug: string (unique),
  name: { ka: string, en: string },
  bio: { ka: string, en: string },
  portrait: string (URL),
  nationality: string,
  birthYear?: number,
  basedIn?: string,
  education?: { ka: string, en: string },
  exhibitions: [{ title: string, year: number, location: string }],
  awards?: [{ title: string, year: number }],
  priceRange: { min: number, max: number, currency: 'USD' },
  externalLinks: { artsper?: string, instagram?: string, website?: string },
  followersCount: number (default: 0),
  artworksCount: number (default: 0),
  isActive: boolean (default: true),
  sortOrder: number (default: 0),
  createdAt: Date,
  updatedAt: Date
}
Indexes: { slug: 1 } (unique), { isActive: 1, sortOrder: 1 }, { name.en: 'text', name.ka: 'text', bio.en: 'text' }
```

### Artwork
```
{
  _id: ObjectId,
  slug: string (unique),
  title: { ka: string, en: string },
  artist: ObjectId (ref: Artist),
  description: { ka: string, en: string },
  medium: string (e.g. 'Inkjet on Hahnemuhle Photo Rag', 'Gelatin Silver Print', 'C-Print'),
  category: 'photography' | 'digital' | 'abstract' | 'portrait' | 'landscape' | 'documentary',
  images: [{
    url: string,
    alt: string,
    width: number,
    height: number,
    isMain: boolean
  }],
  dimensions: {
    width: number (cm),
    height: number (cm),
    depth?: number (cm)
  },
  year?: number,
  series?: string,
  edition: {
    type: 'unique' | 'limited' | 'open' | 'unknown',
    total?: number,
    available?: number,
    number?: string (e.g. '1/5 + 2 AP')
  },
  pricing: {
    amount: number (in cents to avoid float issues),
    currency: 'USD',
    gelAmount?: number (in tetri),
    isOnSale: boolean (default: false),
    saleAmount?: number
  },
  framing: {
    available: boolean (default: true),
    options: ['unframed', 'black', 'white', 'custom']
  },
  size: 'small' | 'medium' | 'large',
  tags: string[],
  provenance?: { ka: string, en: string },
  signature?: string,
  viewsCount: number (default: 0),
  savesCount: number (default: 0),
  status: 'draft' | 'published' | 'sold' | 'archived',
  isFeatured: boolean (default: false),
  sortOrder: number (default: 0),
  createdAt: Date,
  updatedAt: Date
}
Indexes:
  { slug: 1 } (unique)
  { artist: 1, status: 1 }
  { status: 1, category: 1 }
  { status: 1, isFeatured: -1, sortOrder: 1 }
  { 'pricing.amount': 1 }
  { size: 1 }
  { 'edition.type': 1 }
  { tags: 1 }
  { title.en: 'text', title.ka: 'text', description.en: 'text', tags: 'text' }
```

### Exhibition
```
{
  _id: ObjectId,
  slug: string (unique),
  title: { ka: string, en: string },
  subtitle?: { ka: string, en: string },
  description: { ka: string, en: string },
  poster: string (URL),
  images: string[],
  artists: ObjectId[] (ref: Artist),
  startDate: Date,
  endDate: Date,
  openingReception?: Date,
  location: { ka: string, en: string } (default: '14 P. Ingorokva Street, Tbilisi'),
  type: 'solo' | 'group' | 'online',
  status: 'upcoming' | 'current' | 'past',
  isFeatured: boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
Indexes: { slug: 1 } (unique), { status: 1, startDate: -1 }, { artists: 1 }
```

### ArtFair
```
{
  _id: ObjectId,
  slug: string (unique),
  title: { ka: string, en: string },
  description: { ka: string, en: string },
  poster: string (URL),
  images: string[],
  artists: ObjectId[] (ref: Artist),
  artworks: ObjectId[] (ref: Artwork),
  startDate: Date,
  endDate: Date,
  location: string,
  city: string,
  country: string,
  type: 'fair' | 'auction',
  auctionResults?: [{ artwork: ObjectId, soldPrice: number, currency: string, estimateLow?: number, estimateHigh?: number }],
  year: number,
  isFeatured: boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
Indexes: { slug: 1 } (unique), { year: -1 }, { type: 1 }
```

### TeamMember
```
{
  _id: ObjectId,
  name: { ka: string, en: string },
  role: { ka: string, en: string },
  bio: { ka: string, en: string },
  photo: string (URL),
  sortOrder: number (default: 0),
  isActive: boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
Indexes: { isActive: 1, sortOrder: 1 }
```

### Order
```
{
  _id: ObjectId,
  orderNumber: string (unique, auto-generated: 'GFA-YYYYMMDD-XXXX'),
  buyer: ObjectId (ref: User),
  items: [{
    artwork: ObjectId (ref: Artwork),
    title: string (snapshot),
    artist: string (snapshot),
    price: number (cents),
    currency: 'USD' | 'GEL',
    framing: 'unframed' | 'black' | 'white' | 'custom',
    quantity: number (default: 1)
  }],
  subtotal: number (cents),
  shippingCost: number (cents),
  total: number (cents),
  currency: 'USD' | 'GEL',
  shippingAddress: {
    fullName: string,
    street: string,
    city: string,
    state?: string,
    country: string,
    postalCode: string,
    phone: string
  },
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded',
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded',
  paymentMethod?: string,
  paymentId?: string,
  trackingNumber?: string,
  notes?: string,
  cancelReason?: string,
  createdAt: Date,
  updatedAt: Date
}
Indexes:
  { orderNumber: 1 } (unique)
  { buyer: 1, createdAt: -1 }
  { status: 1 }
  { paymentStatus: 1 }
  { createdAt: -1 }
```

### Page (CMS for static pages)
```
{
  _id: ObjectId,
  slug: string (unique),
  title: { ka: string, en: string },
  content: { ka: string, en: string },
  type: 'about' | 'contact' | 'terms' | 'privacy' | 'custom',
  isPublished: boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
Indexes: { slug: 1 } (unique), { type: 1 }
```

### Language
```
{
  _id: ObjectId,
  code: string (unique, e.g. 'ka', 'en'),
  name: string (e.g. 'Georgian', 'English'),
  nativeName: string,
  isDefault: boolean (default: false),
  isActive: boolean (default: true),
  createdAt: Date
}
Indexes: { code: 1 } (unique)
```

### SiteSettings
```
{
  _id: ObjectId,
  key: string (unique),
  value: unknown,
  group: 'general' | 'shop' | 'seo' | 'social' | 'contact',
  updatedAt: Date,
  updatedBy: ObjectId (ref: User)
}
Indexes: { key: 1 } (unique), { group: 1 }
```

---

## API Endpoints

### Auth
```
POST   /api/v1/auth/register            - Register buyer account
POST   /api/v1/auth/login               - Login (returns access + refresh tokens)
POST   /api/v1/auth/refresh             - Refresh access token
POST   /api/v1/auth/logout              - Logout (invalidate refresh token)
POST   /api/v1/auth/logout-all          - Logout all sessions
POST   /api/v1/auth/forgot-password     - Send reset email
POST   /api/v1/auth/reset-password      - Reset password with token
POST   /api/v1/auth/verify-email        - Verify email with token
```

### Users (authenticated)
```
GET    /api/v1/users/me                 - Get current user profile        [auth: buyer+]
PATCH  /api/v1/users/me                 - Update profile                  [auth: buyer+]
PATCH  /api/v1/users/me/password        - Change password                 [auth: buyer+]
DELETE /api/v1/users/me                 - Soft delete account             [auth: buyer+]
GET    /api/v1/users/me/saved           - Get saved artworks              [auth: buyer+]
POST   /api/v1/users/me/saved/:id       - Save artwork                   [auth: buyer+]
DELETE /api/v1/users/me/saved/:id       - Unsave artwork                 [auth: buyer+]
GET    /api/v1/users/me/following        - Get followed artists           [auth: buyer+]
POST   /api/v1/users/me/following/:id    - Follow artist                  [auth: buyer+]
DELETE /api/v1/users/me/following/:id    - Unfollow artist                [auth: buyer+]
GET    /api/v1/users/me/orders           - Get my orders                  [auth: buyer+]
```

### Artists (public)
```
GET    /api/v1/artists                  - List artists (paginated)
GET    /api/v1/artists/:slug            - Get artist detail + artworks
GET    /api/v1/artists/:slug/artworks   - Get artist artworks (paginated, filterable)
```

### Artworks / Shop (public)
```
GET    /api/v1/artworks                 - Browse/search artworks (paginated, filterable)
GET    /api/v1/artworks/featured        - Get featured artworks
GET    /api/v1/artworks/:slug           - Get artwork detail
POST   /api/v1/artworks/:id/view        - Track artwork view              [public]
GET    /api/v1/artworks/:slug/similar   - Get similar artworks
```

**Shop Filters (query params for GET /api/v1/artworks)**:
```
?q=search term                           - Full-text search
&category=photography,landscape           - Category filter (comma-separated)
&artist=artist-slug                       - Filter by artist
&size=small,medium,large                  - Size filter
&priceMin=0&priceMax=100000               - Price range (in cents)
&edition=unique,limited                   - Edition type filter
&framing=true                             - Only artworks with framing available
&status=published                         - Status filter
&sort=newest|price_asc|price_desc|popular - Sort order
&page=1&limit=20                          - Pagination
```

### Exhibitions (public)
```
GET    /api/v1/exhibitions               - List exhibitions (paginated, filter by status)
GET    /api/v1/exhibitions/current        - Get current exhibitions
GET    /api/v1/exhibitions/:slug          - Get exhibition detail
```

### Art Fairs (public)
```
GET    /api/v1/art-fairs                 - List art fairs & auctions (paginated)
GET    /api/v1/art-fairs/:slug           - Get art fair detail with auction results
```

### Team (public)
```
GET    /api/v1/team                      - List team members
```

### Pages (public)
```
GET    /api/v1/pages/:slug               - Get page content (about, contact, terms)
```

### Orders (authenticated)
```
POST   /api/v1/orders                    - Create order (from cart)       [auth: buyer+]
GET    /api/v1/orders/:id                - Get order detail               [auth: buyer+ own order]
PATCH  /api/v1/orders/:id/cancel         - Cancel order                   [auth: buyer+ own, if pending]
```

### Cart (authenticated)
```
GET    /api/v1/cart                       - Get current cart              [auth: buyer+]
POST   /api/v1/cart/items                 - Add item to cart              [auth: buyer+]
PATCH  /api/v1/cart/items/:artworkId      - Update cart item (qty, frame) [auth: buyer+]
DELETE /api/v1/cart/items/:artworkId      - Remove from cart              [auth: buyer+]
DELETE /api/v1/cart                       - Clear cart                    [auth: buyer+]
```

### Languages (public)
```
GET    /api/v1/languages                 - List active languages
```

### Settings (public)
```
GET    /api/v1/settings/:group           - Get settings by group
```

---

## Admin API Endpoints (apps/admin-api on port 3001)

### Admin Auth
```
POST   /api/admin/auth/login             - Admin login
```

### Admin Artists
```
GET    /api/admin/artists                - List all artists               [auth: admin+]
POST   /api/admin/artists                - Create artist                  [auth: admin+]
PATCH  /api/admin/artists/:id            - Update artist                  [auth: admin+]
DELETE /api/admin/artists/:id            - Delete artist                  [auth: admin+]
POST   /api/admin/artists/:id/reorder    - Reorder artist                [auth: admin+]
```

### Admin Artworks
```
GET    /api/admin/artworks               - List all artworks (inc. drafts) [auth: admin+]
POST   /api/admin/artworks               - Create artwork                  [auth: admin+]
PATCH  /api/admin/artworks/:id           - Update artwork                  [auth: admin+]
DELETE /api/admin/artworks/:id           - Delete artwork                  [auth: admin+]
PATCH  /api/admin/artworks/:id/status    - Change status (publish/archive) [auth: admin+]
POST   /api/admin/artworks/:id/feature   - Toggle featured                 [auth: admin+]
```

### Admin Exhibitions
```
GET    /api/admin/exhibitions            - List all                       [auth: admin+]
POST   /api/admin/exhibitions            - Create                         [auth: admin+]
PATCH  /api/admin/exhibitions/:id        - Update                         [auth: admin+]
DELETE /api/admin/exhibitions/:id        - Delete                         [auth: admin+]
```

### Admin Art Fairs
```
GET    /api/admin/art-fairs              - List all                       [auth: admin+]
POST   /api/admin/art-fairs              - Create                         [auth: admin+]
PATCH  /api/admin/art-fairs/:id          - Update                         [auth: admin+]
DELETE /api/admin/art-fairs/:id          - Delete                         [auth: admin+]
```

### Admin Orders
```
GET    /api/admin/orders                 - List all orders (filterable)    [auth: admin+]
GET    /api/admin/orders/:id             - Get order detail                [auth: admin+]
PATCH  /api/admin/orders/:id/status      - Update order status             [auth: admin+]
```

### Admin Team
```
GET    /api/admin/team                   - List team                       [auth: admin+]
POST   /api/admin/team                   - Add member                      [auth: admin+]
PATCH  /api/admin/team/:id              - Update member                   [auth: admin+]
DELETE /api/admin/team/:id              - Delete member                   [auth: admin+]
```

### Admin Pages (CMS)
```
GET    /api/admin/pages                  - List all pages                  [auth: admin+]
POST   /api/admin/pages                  - Create page                     [auth: admin+]
PATCH  /api/admin/pages/:id             - Update page                     [auth: admin+]
DELETE /api/admin/pages/:id             - Delete page                     [auth: admin+]
```

### Admin Languages
```
GET    /api/admin/languages              - List all languages              [auth: admin+]
POST   /api/admin/languages              - Add language                    [auth: admin+]
PATCH  /api/admin/languages/:id         - Update language                 [auth: admin+]
DELETE /api/admin/languages/:id         - Delete language                 [auth: admin+]
```

### Admin Settings
```
GET    /api/admin/settings               - Get all settings                [auth: admin+]
PATCH  /api/admin/settings/:key         - Update setting                  [auth: superadmin]
```

### Admin Users
```
GET    /api/admin/users                  - List users                      [auth: admin+]
GET    /api/admin/users/:id             - Get user detail                 [auth: admin+]
PATCH  /api/admin/users/:id/role        - Change user role                [auth: superadmin]
PATCH  /api/admin/users/:id/status      - Activate/deactivate             [auth: admin+]
```

### Admin Dashboard
```
GET    /api/admin/dashboard/overview     - Stats: total artists, artworks, orders, revenue [auth: admin+]
GET    /api/admin/dashboard/sales        - Sales chart data (by period)    [auth: admin+]
GET    /api/admin/dashboard/popular      - Most viewed/saved artworks      [auth: admin+]
```

### Admin File Upload
```
POST   /api/admin/upload                 - Upload image                    [auth: admin+]
POST   /api/admin/upload/bulk            - Upload multiple images          [auth: admin+]
DELETE /api/admin/upload/:filename       - Delete uploaded file            [auth: admin+]
```

---

## Validation Rules

### User Registration
```
email: z.string().email().max(255).toLowerCase().trim()
password: z.string().min(8).max(128).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/)
firstName: z.string().min(1).max(100).trim()
lastName: z.string().min(1).max(100).trim()
language: z.enum(['ka', 'en']).optional()
```

### Create Artwork
```
title: z.object({ ka: z.string().min(1).max(200), en: z.string().min(1).max(200) })
artist: z.string().regex(/^[a-f\d]{24}$/i)
description: z.object({ ka: z.string().max(2000), en: z.string().max(2000) })
medium: z.string().min(1).max(200)
category: z.enum(['photography', 'digital', 'abstract', 'portrait', 'landscape', 'documentary'])
dimensions: z.object({ width: z.number().positive(), height: z.number().positive(), depth: z.number().positive().optional() })
edition: z.object({
  type: z.enum(['unique', 'limited', 'open', 'unknown']),
  total: z.number().int().positive().optional(),
  available: z.number().int().min(0).optional(),
  number: z.string().max(50).optional()
})
pricing: z.object({
  amount: z.number().int().min(0),
  currency: z.literal('USD'),
  gelAmount: z.number().int().min(0).optional(),
  isOnSale: z.boolean().optional(),
  saleAmount: z.number().int().min(0).optional()
})
framing: z.object({
  available: z.boolean(),
  options: z.array(z.enum(['unframed', 'black', 'white', 'custom']))
})
size: z.enum(['small', 'medium', 'large'])
tags: z.array(z.string().max(50)).max(20).optional()
status: z.enum(['draft', 'published']).optional()
```

### Create Order
```
items: z.array(z.object({
  artworkId: z.string().regex(/^[a-f\d]{24}$/i),
  framing: z.enum(['unframed', 'black', 'white', 'custom']),
  quantity: z.number().int().min(1).max(5)
})).min(1).max(20)
shippingAddress: z.object({
  fullName: z.string().min(1).max(200),
  street: z.string().min(1).max(500),
  city: z.string().min(1).max(100),
  state: z.string().max(100).optional(),
  country: z.string().min(1).max(100),
  postalCode: z.string().min(1).max(20),
  phone: z.string().min(5).max(20)
})
currency: z.enum(['USD', 'GEL'])
```

### Pagination (query params)
```
page: z.coerce.number().int().min(1).default(1)
limit: z.coerce.number().int().min(1).max(100).default(20)
```

### Size Classification
```
small: under 40cm (either dimension)
medium: 40-100cm
large: over 100cm
```

### Price Range Filters
```
under $100 (under 10000 cents)
$101-$500 (10100-50000 cents)
$501-$1000 (50100-100000 cents)
over $1001 (over 100100 cents)
```

---

## Business Logic Rules

### Order Flow
1. Buyer adds items to cart (validates artwork is published + available)
2. Buyer creates order from cart (validates stock, calculates totals with framing surcharges)
3. Order status: pending -> confirmed (after payment) -> processing -> shipped -> delivered
4. On order confirmed: decrement edition available count, mark as sold if no more available
5. On order cancelled (if pending): release stock back
6. Custom framing: mark order as "contact us" — admin follows up manually

### Framing Pricing
```
unframed: base price
black frame: base price + 15%
white frame: base price + 15%
custom frame: contact us (no online pricing)
```

### Currency Conversion
- All prices stored in USD (cents) as primary
- GEL amounts stored separately (admin sets manually, NOT auto-converted)
- Frontend shows price in user's selected currency

### Artist Follow System
- Users can follow artists
- followersCount incremented/decremented on follow/unfollow
- Future: email notifications on new artworks from followed artists

### Artwork Views
- Track views with debouncing (max 1 view per user per artwork per hour)
- viewsCount on artwork document for popular sorting

### Search
- Full-text search on artwork title, description, tags (MongoDB text index)
- Autocomplete on artwork titles and artist names
- Filter combinations: category + size + price range + edition type + artist
- Sort: newest, price ascending, price descending, most popular (views+saves)

### Multi-language
- All content fields are objects: { ka: string, en: string }
- API returns the requested language via Accept-Language header or ?lang= query param
- Admin can add new languages (adds new keys to content objects)
- Default: English

---

## Environment Variables

```
NODE_ENV=development
API_PORT=3000
ADMIN_API_PORT=3001

MONGODB_URI=mongodb://localhost:27017/gallery-fotoatelier
REDIS_URL=redis://localhost:6379

JWT_SECRET=<random-64-char>
JWT_REFRESH_SECRET=<random-64-char>
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

APP_NAME=Gallery Fotoatelier
APP_URL=http://localhost:3000
ADMIN_URL=http://localhost:3001
FRONTEND_URL=http://localhost:5173

UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
ALLOWED_MIME_TYPES=image/jpeg,image/png,image/webp

GEMINI_API_KEY=<gemini-api-key>
```

---

## Docker Services

```yaml
services:
  mongodb:
    image: mongo:7
    ports: ["27017:27017"]
    volumes: [mongodb_data:/data/db]
    healthcheck: mongosh --eval "db.runCommand('ping')"

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    healthcheck: redis-cli ping

  api:
    build: ./apps/api
    ports: ["3000:3000"]
    depends_on: [mongodb, redis]
    env_file: .env

  admin-api:
    build: ./apps/admin-api
    ports: ["3001:3001"]
    depends_on: [mongodb, redis]
    env_file: .env
```

---

## Testing Requirements

### Backend Tests (Vitest + Supertest + MongoDB Memory Server)
- Unit tests for all services
- Integration tests for all endpoints
- Auth flow: register -> verify -> login -> access -> refresh -> logout
- CRUD tests for every entity
- Filter/search combination tests
- Order flow end-to-end
- Multi-language response tests
- File upload validation
- Rate limiting tests

### Coverage Target: 80%+

### E2E Tests (Playwright)
- Full buyer journey: browse -> search -> filter -> save -> add to cart -> order
- Artist detail page with gallery
- Exhibition browsing
- Admin: create artist -> add artwork -> publish -> verify in shop
- Multi-language switching
- Responsive (mobile, tablet, desktop)

---

## Acceptance Criteria

- [ ] All auth endpoints work (register, login, refresh, logout, forgot/reset password)
- [ ] Artists CRUD with bilingual content (ka/en)
- [ ] Artworks with full shop features (filters, search, sort, pagination)
- [ ] Size filter: small (<40cm), medium (40-100cm), large (>100cm)
- [ ] Price filter: under $100, $101-500, $501-1000, over $1001
- [ ] Edition filter: unique, limited, open, unknown
- [ ] Framing options: unframed, black, white, custom (contact us)
- [ ] Multi-currency: USD primary, GEL secondary
- [ ] Multi-language: Georgian (ka) and English (en) on all content
- [ ] Cart system with framing surcharges
- [ ] Order creation and status management
- [ ] Exhibition and Art Fair pages with bilingual content
- [ ] Team page management
- [ ] CMS pages (about, contact, terms)
- [ ] Admin panel with full CRUD for all entities
- [ ] Admin language management (add/remove languages)
- [ ] Admin dashboard with overview stats
- [ ] File upload for images (MIME + size validation)
- [ ] Save/follow system for buyers
- [ ] View tracking with debounce
- [ ] Health check endpoints on both APIs
- [ ] All endpoints validated with Zod
- [ ] All endpoints rate limited
- [ ] No sensitive data leaks
- [ ] 80%+ test coverage
- [ ] Docker compose starts all services
- [ ] Pnpm build with zero TypeScript errors

---

## Phase Execution Order

1. **Foundation**: Monorepo, Docker, shared types/validators, all models, database connection
2. **Auth**: Register, login, JWT, refresh tokens, user profile CRUD
3. **Core Domain**: Artists + Artworks (full CRUD with filters, search, sort)
4. **Secondary Domain**: Exhibitions, Art Fairs, Team, Pages, Languages, Settings
5. **Business Flow**: Cart, Orders, framing pricing, stock management, view tracking
6. **Search & Discovery**: Full-text search, autocomplete, saved/followed, popular/featured
7. **Admin Panel**: Admin API with dashboard, analytics, file upload, bulk operations
8. **E2E Tests**: Full journey tests with Playwright
9. **Polish**: Security audit, performance, API docs, final checklist

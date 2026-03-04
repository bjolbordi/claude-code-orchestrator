/** Bilingual text field */
export interface BilingualText {
  ka: string;
  en: string;
}

/** Supported languages */
export type Language = 'ka' | 'en';

/** Supported currencies */
export type Currency = 'USD' | 'GEL';

/** Size classification */
export type SizeClass = 'small' | 'medium' | 'large';

/** Rarity levels */
export type Rarity = 'unique' | 'limited' | 'open' | 'unknown';

/** Framing options */
export type FrameOption = 'unframed' | 'black' | 'white' | 'custom';

/** Delivery method */
export type DeliveryMethod = 'pickup' | 'delivery';

/** Address */
export interface Address {
  address: string;
  city: string;
  country: string;
  postalCode: string;
}

/** Order status */
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

/** Artist */
export interface Artist {
  _id: string;
  name: BilingualText;
  bio: BilingualText;
  portrait: string;
  slug: string;
  artworkCount: number;
  isActive: boolean;
}

/** Shop Category */
export interface Category {
  _id: string;
  name: BilingualText;
  slug: string;
  description: BilingualText;
  image?: string;
  subcategories: Subcategory[];
  displayOrder: number;
  isActive: boolean;
}

/** Subcategory */
export interface Subcategory {
  _id: string;
  name: BilingualText;
  slug: string;
  parentCategoryId: string;
  displayOrder: number;
  isActive: boolean;
}

/** Social share button visibility */
export interface ShareButtons {
  facebook: boolean;
  twitter: boolean;
  pinterest: boolean;
  whatsapp: boolean;
  telegram: boolean;
  copyLink: boolean;
}

/** Size variant for an artwork */
export interface SizeVariant {
  _id: string;
  label: BilingualText;
  dimensions: { width: number; height: number; unit: 'cm' | 'in' };
  priceCents: number;
}

/** Shop display settings */
export interface ShopSettings {
  visibleFilters: {
    category: boolean;
    size: boolean;
    rarity: boolean;
    priceRange: boolean;
  };
  defaultSort: 'recommended' | 'price-asc' | 'price-desc' | 'newest' | 'popular';
  defaultGridColumns: 2 | 3 | 4;
  customPriceRanges?: Array<{ label: BilingualText; min: number; max: number }>;
  saleBanner?: {
    enabled: boolean;
    text: BilingualText;
    backgroundColor: string;
    textColor: string;
  };
}

/** Artwork (gallery) */
export interface Artwork {
  _id: string;
  title: BilingualText;
  artist: Artist | string;
  description: BilingualText;
  images: string[];
  category: string;
  categoryId?: string;
  subcategoryId?: string;
  medium: BilingualText;
  year: number;
  dimensions: {
    width: number;
    height: number;
    unit: 'cm' | 'in';
  };
  sizeClass: SizeClass;
  price: {
    amount: number;
    currency: Currency;
  };
  gelPrice?: {
    amount: number;
    currency: 'GEL';
  };
  rarity: Rarity;
  edition?: {
    current: number;
    total: number;
  };
  sizeVariants?: SizeVariant[];
  isForSale: boolean;
  isFeatured: boolean;
  viewCount: number;
  slug: string;
  videoUrl?: string;
}

/** Exhibition */
export interface Exhibition {
  _id: string;
  title: BilingualText;
  excerpt: BilingualText;
  description: BilingualText;
  aboutArtist: BilingualText;
  poster: string;
  images: string[];
  startDate: string;
  endDate: string;
  location: BilingualText;
  artists: Artist[];
  isCurrent: boolean;
  slug: string;
}

/** Art Fair */
export interface ArtFair {
  _id: string;
  title: BilingualText;
  excerpt: BilingualText;
  description: BilingualText;
  poster: string;
  images: string[];
  startDate: string;
  endDate: string;
  location: BilingualText;
  artworks: Artwork[];
  slug: string;
}

/** Team Member */
export interface TeamMember {
  _id: string;
  name: BilingualText;
  role: BilingualText;
  bio: BilingualText;
  photo: string;
  order: number;
}

/** Cart item extends Artwork with framing and quantity */
export interface CartItem {
  artwork: Artwork;
  quantity: number;
  frame: FrameOption;
  totalPrice: number;
}

/** Paginated API response */
export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/** Single item API response */
export interface ApiResponse<T> {
  success: true;
  data: T;
}

/** API error response */
export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/** Shop filter params */
export interface ShopFilters {
  category?: string;
  sizeClass?: SizeClass;
  rarity?: Rarity;
  priceMin?: number;
  priceMax?: number;
  artistId?: string;
  search?: string;
  sort?: 'price-asc' | 'price-desc' | 'newest' | 'popular';
  page?: number;
  limit?: number;
}

/** AI Interpretation from Gemini */
export interface AIInterpretation {
  mood: string;
  philosophicalInsight: string;
  sonificationDescription: string;
}

/** Order from checkout */
export interface Order {
  _id: string;
  userId?: string;
  items: Array<{
    artworkId: string;
    artworkTitle: BilingualText;
    artworkImage: string;
    quantity: number;
    frame: FrameOption;
    unitPrice: number;
    totalPrice: number;
  }>;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    postalCode: string;
  };
  deliveryMethod?: DeliveryMethod;
  shippingAddress?: Address;
  billingAddress?: Address;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  currency: Currency;
  status: OrderStatus;
  trackingId?: string;
  trackingUrl?: string;
  createdAt: string;
  updatedAt: string;
}

/** FAQ item */
export interface FAQ {
  _id: string;
  question: BilingualText;
  answer: BilingualText;
  displayOrder: number;
  isPublished: boolean;
}

/** Site-wide settings */
export interface SiteSettings {
  galleryName: BilingualText;
  galleryDescription: BilingualText;
  socialLinks: {
    instagram: string;
    facebook: string;
    behance: string;
    pinterest: string;
  };
  footerText: BilingualText;
  shippingThreshold: number;
  taxPercentage: number;
  frameMultipliers: {
    black: number;
    white: number;
    custom: number;
  };
  heroContent: {
    title: string;
    subtitle: BilingualText;
  };
  homeAboutSection: {
    label: BilingualText;
    title: BilingualText;
    description: BilingualText;
    image: string;
  };
  shareButtons: ShareButtons;
  shopSettings: ShopSettings;
  fieldLimits: {
    title: number;
    shortDescription: number;
    description: number;
    excerpt: number;
  };
}

/** User notification */
export interface UserNotification {
  _id: string;
  type: 'tracking_added' | 'status_changed' | 'message_received';
  orderId?: string;
  orderLabel?: string;
  conversationId?: string;
  message: BilingualText;
  read: boolean;
  createdAt: string;
}

/** Product review */
export interface Review {
  _id: string;
  artworkId: string;
  userId?: string;
  authorName: string;
  rating: number;
  comment: string;
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Inbox message */
export interface Message {
  _id: string;
  conversationId: string;
  senderType: 'user' | 'admin' | 'guest';
  senderName: string;
  senderEmail?: string;
  content: string;
  read: boolean;
  createdAt: string;
}

/** Conversation thread */
export interface Conversation {
  _id: string;
  userId?: string;
  guestName?: string;
  guestEmail?: string;
  subject: string;
  messages: Message[];
  status: 'open' | 'resolved';
  lastMessageAt: string;
  createdAt: string;
}

/** Registered user */
export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthDate?: string;
  passwordHash: string;
  address?: Address;
  shippingAddress?: Address;
  billingAddress?: Address;
  wishlist: string[];
  notifications?: UserNotification[];
  resetPasswordToken?: string;
  resetPasswordExpires?: string;
  createdAt: string;
  updatedAt: string;
}

/** Dropshop collection */
export interface DropshopCollection {
  _id: string;
  title: BilingualText;
  description: BilingualText;
  artist: Artist | string;
  coverImage: string;
  images: string[];
  videoUrl?: string;
  artworkIds: string[];
  releaseDate: string;
  isActive: boolean;
  slug: string;
}

/** News / Press article */
export interface NewsArticle {
  _id: string;
  title: BilingualText;
  excerpt: BilingualText;
  content: BilingualText;
  coverImage: string;
  publishedAt: string;
  isPublished: boolean;
  slug: string;
}

/** Newsletter subscriber */
export interface NewsletterSubscriber {
  _id: string;
  email: string;
  subscribedAt: string;
}

/** Activity log entry */
export interface ActivityLogEntry {
  _id: string;
  action: string;
  entityType: string;
  entityId: string;
  entityLabel: string;
  timestamp: string;
}

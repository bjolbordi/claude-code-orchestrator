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

/** Artwork (gallery) */
export interface Artwork {
  _id: string;
  title: BilingualText;
  artist: Artist | string;
  description: BilingualText;
  images: string[];
  category: string;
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
  description: BilingualText;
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

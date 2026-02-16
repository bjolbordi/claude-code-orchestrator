import axios from 'axios';
import type {
  Artist,
  Artwork,
  Exhibition,
  ArtFair,
  TeamMember,
  PaginatedResponse,
  ApiResponse,
  ShopFilters,
} from '@/types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach auth token if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — extract data
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response) {
      return Promise.reject(error.response.data);
    }
    return Promise.reject(error);
  },
);

// ============================================================================
// ARTWORKS / SHOP
// ============================================================================

export async function getArtworks(
  filters: ShopFilters = {},
): Promise<PaginatedResponse<Artwork>> {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.sizeClass) params.set('sizeClass', filters.sizeClass);
  if (filters.rarity) params.set('rarity', filters.rarity);
  if (filters.priceMin !== undefined) params.set('priceMin', String(filters.priceMin));
  if (filters.priceMax !== undefined) params.set('priceMax', String(filters.priceMax));
  if (filters.artistId) params.set('artistId', filters.artistId);
  if (filters.search) params.set('search', filters.search);
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.page) params.set('page', String(filters.page));
  if (filters.limit) params.set('limit', String(filters.limit));

  const { data } = await api.get<PaginatedResponse<Artwork>>(
    `/artworks?${params.toString()}`,
  );
  return data;
}

export async function getArtwork(slug: string): Promise<ApiResponse<Artwork>> {
  const { data } = await api.get<ApiResponse<Artwork>>(`/artworks/${slug}`);
  return data;
}

export async function getFeaturedArtworks(): Promise<ApiResponse<Artwork[]>> {
  const { data } = await api.get<ApiResponse<Artwork[]>>('/artworks/featured');
  return data;
}

// ============================================================================
// ARTISTS
// ============================================================================

export async function getArtists(): Promise<PaginatedResponse<Artist>> {
  const { data } = await api.get<PaginatedResponse<Artist>>('/artists');
  return data;
}

export async function getArtist(slug: string): Promise<ApiResponse<Artist>> {
  const { data } = await api.get<ApiResponse<Artist>>(`/artists/${slug}`);
  return data;
}

export async function getArtistArtworks(
  artistId: string,
): Promise<PaginatedResponse<Artwork>> {
  const { data } = await api.get<PaginatedResponse<Artwork>>(
    `/artists/${artistId}/artworks`,
  );
  return data;
}

// ============================================================================
// EXHIBITIONS
// ============================================================================

export async function getExhibitions(): Promise<PaginatedResponse<Exhibition>> {
  const { data } = await api.get<PaginatedResponse<Exhibition>>('/exhibitions');
  return data;
}

export async function getExhibition(
  slug: string,
): Promise<ApiResponse<Exhibition>> {
  const { data } = await api.get<ApiResponse<Exhibition>>(
    `/exhibitions/${slug}`,
  );
  return data;
}

// ============================================================================
// ART FAIRS
// ============================================================================

export async function getArtFairs(): Promise<PaginatedResponse<ArtFair>> {
  const { data } = await api.get<PaginatedResponse<ArtFair>>('/art-fairs');
  return data;
}

export async function getArtFair(slug: string): Promise<ApiResponse<ArtFair>> {
  const { data } = await api.get<ApiResponse<ArtFair>>(`/art-fairs/${slug}`);
  return data;
}

// ============================================================================
// TEAM
// ============================================================================

export async function getTeamMembers(): Promise<ApiResponse<TeamMember[]>> {
  const { data } = await api.get<ApiResponse<TeamMember[]>>('/team');
  return data;
}

// ============================================================================
// ORDERS
// ============================================================================

export interface CreateOrderPayload {
  items: Array<{
    artworkId: string;
    quantity: number;
    frame: string;
  }>;
  shippingAddress: {
    fullName: string;
    address: string;
    city: string;
    country: string;
    postalCode: string;
    phone: string;
  };
  currency: 'USD' | 'GEL';
}

export async function createOrder(
  payload: CreateOrderPayload,
): Promise<ApiResponse<{ orderId: string; total: number }>> {
  const { data } = await api.post<
    ApiResponse<{ orderId: string; total: number }>
  >('/orders', payload);
  return data;
}

export default api;

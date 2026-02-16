/**
 * Mock data for development — replaced by real API calls when backend is ready.
 * All prices are in cents (USD).
 */
import type { Artwork, Artist, Exhibition, ArtFair, TeamMember } from '@/types';

export const MOCK_ARTISTS: Artist[] = [
  {
    _id: 'a1',
    name: { ka: 'ნინო მაჭავარიანი', en: 'Nino Machavariani' },
    bio: {
      ka: 'თანამედროვე ფოტოგრაფიის ოსტატი, რომელიც კავკასიის ბუნებრივ სილამაზეს აფიქსირებს.',
      en: 'Contemporary photography master capturing the natural beauty of the Caucasus.',
    },
    portrait: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    slug: 'nino-machavariani',
    artworkCount: 24,
    isActive: true,
  },
  {
    _id: 'a2',
    name: { ka: 'გიორგი ბერიძე', en: 'Giorgi Beridze' },
    bio: {
      ka: 'აბსტრაქტული ფოტოგრაფიის პიონერი საქართველოში.',
      en: 'Pioneer of abstract photography in Georgia.',
    },
    portrait: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    slug: 'giorgi-beridze',
    artworkCount: 18,
    isActive: true,
  },
  {
    _id: 'a3',
    name: { ka: 'თამარ ჯავახიშვილი', en: 'Tamar Javakhishvili' },
    bio: {
      ka: 'პორტრეტისტი, რომელიც ადამიანის ემოციების სიღრმეს იკვლევს.',
      en: 'Portrait artist exploring the depth of human emotions.',
    },
    portrait: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
    slug: 'tamar-javakhishvili',
    artworkCount: 15,
    isActive: true,
  },
];

export const MOCK_ARTWORKS: Artwork[] = [
  {
    _id: 'w1',
    title: { ka: 'კავკასიის გარიჟრაჟი', en: 'Caucasus Dawn' },
    artist: MOCK_ARTISTS[0]!,
    description: {
      ka: 'მთების მაჯესტური ხედი გარიჟრაჟზე, სადაც სინათლე და ჩრდილი ტანგოს ცეკვავს.',
      en: 'A majestic mountain view at dawn, where light and shadow dance a tango.',
    },
    images: [
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=800&q=80',
    ],
    category: 'Landscape',
    medium: { ka: 'არქივალური პიგმენტის ბეჭდვა', en: 'Archival Pigment Print' },
    year: 2024,
    dimensions: { width: 120, height: 80, unit: 'cm' },
    sizeClass: 'large',
    price: { amount: 24000, currency: 'USD' },
    gelPrice: { amount: 65000, currency: 'GEL' },
    rarity: 'limited',
    edition: { current: 3, total: 50 },
    isForSale: true,
    isFeatured: true,
    viewCount: 342,
    slug: 'caucasus-dawn',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-abstract-flowing-purple-and-blue-neon-liquid-27201-large.mp4',
  },
  {
    _id: 'w2',
    title: { ka: 'თბილისის ღამე', en: 'Tbilisi Nightscape' },
    artist: MOCK_ARTISTS[1]!,
    description: {
      ka: 'ძველი თბილისის ქუჩები ღამის განათებაში.',
      en: 'Streets of old Tbilisi in nocturnal illumination.',
    },
    images: [
      'https://images.unsplash.com/photo-1633167606207-d840b5070fc2?auto=format&fit=crop&w=1600&q=80',
    ],
    category: 'Urban',
    medium: { ka: 'C-Print ალუმინზე', en: 'C-Print on Aluminum' },
    year: 2023,
    dimensions: { width: 100, height: 70, unit: 'cm' },
    sizeClass: 'large',
    price: { amount: 89000, currency: 'USD' },
    gelPrice: { amount: 240000, currency: 'GEL' },
    rarity: 'unique',
    isForSale: true,
    isFeatured: true,
    viewCount: 215,
    slug: 'tbilisi-nightscape',
  },
  {
    _id: 'w3',
    title: { ka: 'ქრომატული ქაოსი', en: 'Chromatic Chaos' },
    artist: MOCK_ARTISTS[1]!,
    description: {
      ka: 'ორგანული ფერის აფეთქება, მანქანით სინთეზირებული.',
      en: 'An explosion of organic color synthesized by machine.',
    },
    images: [
      'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1600&q=80',
    ],
    category: 'Abstract',
    medium: { ka: 'ლიმიტირებული ბეჭდვა', en: 'Limited Edition Print' },
    year: 2024,
    dimensions: { width: 60, height: 80, unit: 'cm' },
    sizeClass: 'medium',
    price: { amount: 45000, currency: 'USD' },
    gelPrice: { amount: 122000, currency: 'GEL' },
    rarity: 'limited',
    edition: { current: 12, total: 25 },
    isForSale: true,
    isFeatured: false,
    viewCount: 178,
    slug: 'chromatic-chaos',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-abstract-ink-in-water-background-27200-large.mp4',
  },
  {
    _id: 'w4',
    title: { ka: 'ჩუმი არქიტექტორი', en: 'Silent Architect' },
    artist: MOCK_ARTISTS[2]!,
    description: {
      ka: 'სიზმრების გეომეტრია, არქიტექტურული სიზუსტით გამოხატული.',
      en: 'The geometry of dreams manifested through architectural precision.',
    },
    images: [
      'https://images.unsplash.com/photo-1605106702734-205df224ecce?auto=format&fit=crop&w=1600&q=80',
    ],
    category: 'Architecture',
    medium: { ka: 'ფოტოგრაფია', en: 'Photography' },
    year: 2024,
    dimensions: { width: 30, height: 40, unit: 'cm' },
    sizeClass: 'small',
    price: { amount: 12000, currency: 'USD' },
    gelPrice: { amount: 32500, currency: 'GEL' },
    rarity: 'open',
    isForSale: true,
    isFeatured: true,
    viewCount: 95,
    slug: 'silent-architect',
  },
  {
    _id: 'w5',
    title: { ka: 'შუქის შეხება', en: 'Touch of Light' },
    artist: MOCK_ARTISTS[0]!,
    description: {
      ka: 'სინათლის სხივი ბნელ ოთახში - სიმშვიდის მომენტი.',
      en: 'A ray of light in a dark room - a moment of tranquility.',
    },
    images: [
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1581337204873-ef367ad8f0a1?auto=format&fit=crop&w=800&q=80',
    ],
    category: 'Fine Art',
    medium: { ka: 'არქივალური ჟიკლე ბეჭდვა', en: 'Archival Giclée Print' },
    year: 2024,
    dimensions: { width: 80, height: 60, unit: 'cm' },
    sizeClass: 'medium',
    price: { amount: 34000, currency: 'USD' },
    gelPrice: { amount: 92000, currency: 'GEL' },
    rarity: 'limited',
    edition: { current: 5, total: 30 },
    isForSale: true,
    isFeatured: false,
    viewCount: 156,
    slug: 'touch-of-light',
  },
  {
    _id: 'w6',
    title: { ka: 'აეთერული ნისლი', en: 'Aetheric Mist' },
    artist: MOCK_ARTISTS[2]!,
    description: {
      ka: 'სიჩუმის ვიზუალური გამოვლინება, ალგორითმული მედიტაციის შედეგი.',
      en: 'The visual manifestation of silence, result of algorithmic meditation.',
    },
    images: [
      'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1519750783826-e2420f4d687f?auto=format&fit=crop&w=800&q=80',
    ],
    category: 'Abstract',
    medium: { ka: 'ლიმიტირებული ბეჭდვა', en: 'Limited Edition Print' },
    year: 2023,
    dimensions: { width: 50, height: 70, unit: 'cm' },
    sizeClass: 'medium',
    price: { amount: 45000, currency: 'USD' },
    gelPrice: { amount: 122000, currency: 'GEL' },
    rarity: 'limited',
    edition: { current: 8, total: 20 },
    isForSale: true,
    isFeatured: false,
    viewCount: 203,
    slug: 'aetheric-mist',
  },
];

export const MOCK_EXHIBITIONS: Exhibition[] = [
  {
    _id: 'e1',
    title: { ka: 'სინათლის მეტამორფოზა', en: 'Metamorphosis of Light' },
    description: {
      ka: 'თანამედროვე ფოტოგრაფიის გამოფენა, სადაც სინათლე მთავარი პერსონაჟია.',
      en: 'Contemporary photography exhibition where light is the main character.',
    },
    poster: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=1200&q=80',
    ],
    startDate: '2026-02-01',
    endDate: '2026-03-15',
    location: { ka: 'Gallery Fotoatelier, თბილისი', en: 'Gallery Fotoatelier, Tbilisi' },
    artists: [MOCK_ARTISTS[0]!, MOCK_ARTISTS[1]!],
    isCurrent: true,
    slug: 'metamorphosis-of-light',
  },
  {
    _id: 'e2',
    title: { ka: 'კავკასიის სულები', en: 'Souls of the Caucasus' },
    description: {
      ka: 'პორტრეტების გამოფენა კავკასიის ხალხების შესახებ.',
      en: 'Portrait exhibition about the people of the Caucasus.',
    },
    poster: 'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=1200&q=80',
    images: [],
    startDate: '2026-04-01',
    endDate: '2026-05-15',
    location: { ka: 'Gallery Fotoatelier, თბილისი', en: 'Gallery Fotoatelier, Tbilisi' },
    artists: [MOCK_ARTISTS[2]!],
    isCurrent: false,
    slug: 'souls-of-caucasus',
  },
];

export const MOCK_ART_FAIRS: ArtFair[] = [
  {
    _id: 'af1',
    title: { ka: 'Tbilisi Art Fair 2026', en: 'Tbilisi Art Fair 2026' },
    description: {
      ka: 'წლიური არტ ბაზრობა თბილისში, სადაც წარმოდგენილია საუკეთესო თანამედროვე ხელოვნება.',
      en: 'Annual art fair in Tbilisi featuring the best in contemporary art.',
    },
    poster: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80',
    images: [],
    startDate: '2026-05-20',
    endDate: '2026-05-25',
    location: { ka: 'ExpoGeorgia, თბილისი', en: 'ExpoGeorgia, Tbilisi' },
    artworks: [MOCK_ARTWORKS[0]!, MOCK_ARTWORKS[1]!],
    slug: 'tbilisi-art-fair-2026',
  },
];

export const MOCK_TEAM: TeamMember[] = [
  {
    _id: 't1',
    name: { ka: 'ლუკა წერეთელი', en: 'Luka Tsereteli' },
    role: { ka: 'დამფუძნებელი და დირექტორი', en: 'Founder & Director' },
    bio: {
      ka: '20 წელზე მეტი გამოცდილება ხელოვნების სფეროში.',
      en: 'Over 20 years of experience in the art industry.',
    },
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
    order: 1,
  },
  {
    _id: 't2',
    name: { ka: 'ანა კვარაცხელია', en: 'Ana Kvaratskhelia' },
    role: { ka: 'კურატორი', en: 'Curator' },
    bio: {
      ka: 'თანამედროვე ხელოვნების კურატორი მრავალწლიანი საერთაშორისო გამოცდილებით.',
      en: 'Contemporary art curator with extensive international experience.',
    },
    photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    order: 2,
  },
  {
    _id: 't3',
    name: { ka: 'დავით მგელაძე', en: 'Davit Mgeladze' },
    role: { ka: 'გალერეის მენეჯერი', en: 'Gallery Manager' },
    bio: {
      ka: 'ოპერაციების და კლიენტთა მომსახურების სპეციალისტი.',
      en: 'Operations and client relations specialist.',
    },
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    order: 3,
  },
];

/**
 * Get mock categories from artworks
 */
export function getMockCategories(): string[] {
  const cats = new Set(MOCK_ARTWORKS.map((a) => a.category));
  return ['All', ...Array.from(cats)];
}

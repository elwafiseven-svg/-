export enum CategoryId {
  ALL = 'all',
  CARS = 'cars',
  ELECTRONICS = 'electronics',
  REAL_ESTATE = 'real_estate',
  FURNITURE = 'furniture',
  APPLIANCES = 'appliances',
  WATCHES = 'watches',
  EQUIPMENT = 'equipment',
}

export enum ItemCondition {
  NEW = 'جديد',
  LIKE_NEW = 'أخو الجديد',
  GOOD = 'مستعمل نظيف',
  FAIR = 'يحتاج صيانة خفيفة',
}

export enum ActiveTab {
  MARKET = 'market',
  FAVORITES = 'favorites',
  MESSAGES = 'messages',
  MY_LISTINGS = 'my_listings',
}

export enum ViewMode {
  GRID = 'grid',
  LIST = 'list',
}

export enum SortOption {
  NEWEST = 'newest',
  HIGHEST_SAVINGS = 'highest_savings',
  PRICE_LOW = 'price_low',
  PRICE_HIGH = 'price_high',
}

export interface CategoryDef {
  id: CategoryId;
  label: string;
  shortLabel: string;
}

export interface CommentBid {
  id: string;
  author: string;
  text: string;
  bidAmount?: number;
  createdAt: string;
  isSellerReply?: boolean;
}

export interface Listing {
  id: string;
  code: string;
  title: string;
  description: string;
  category: Exclude<CategoryId, CategoryId.ALL>;
  city: string;
  district?: string;
  condition: ItemCondition;
  price: number | null; // null means "على السوم"
  originalPrice?: number;
  sellerName: string;
  sellerPhone: string;
  createdAt: string;
  views: number;
  imageUrl?: string;
  isSold?: boolean;
  isOwner?: boolean;
  specs?: Record<string, string>;
  comments: CommentBid[];
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'other';
  text: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPrice: number | null;
  listingImageUrl?: string;
  sellerName: string;
  sellerPhone: string;
  messages: ChatMessage[];
  updatedAt: string;
  unread?: boolean;
}

export interface MarketplaceState {
  listings: Listing[];
  favorites: string[];
  conversations: Conversation[];
  userName: string;
  userPhone: string;
}

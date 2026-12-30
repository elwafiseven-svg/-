import { CategoryDef, CategoryId, Listing } from '../types/marketplace';

export const CATEGORIES: CategoryDef[] = [
  { id: CategoryId.ALL, label: 'جميع الأقسام', shortLabel: 'الكل' },
  { id: CategoryId.CARS, label: 'السيارات والمركبات', shortLabel: 'سيارات' },
  { id: CategoryId.REAL_ESTATE, label: 'العقارات', shortLabel: 'عقار' },
  { id: CategoryId.ELECTRONICS, label: 'الأجهزة والإلكترونيات', shortLabel: 'أجهزة' },
  { id: CategoryId.APPLIANCES, label: 'الأجهزة المنزلية والقهوة', shortLabel: 'منزلية' },
  { id: CategoryId.FURNITURE, label: 'الأثاث والديكور', shortLabel: 'أثاث' },
  { id: CategoryId.WATCHES, label: 'الساعات والمقتنيات', shortLabel: 'ساعات' },
  { id: CategoryId.EQUIPMENT, label: 'معدات وأدوات', shortLabel: 'معدات' },
];

export const CITIES: string[] = [
  'الكل',
  'الرياض',
  'جدة',
  'الدمام',
  'الخبر',
  'مكة المكرمة',
  'المدينة المنورة',
  'أبها',
  'تبوك',
  'القصيم',
];

export function getCategoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? 'أخرى';
}

export function getCategoryShortLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.shortLabel ?? 'أخرى';
}

export function formatPrice(price: number | null): string {
  if (price === null || Number.isNaN(price)) {
    return 'على السوم';
  }
  return `${new Intl.NumberFormat('en-US').format(Math.round(price))} ر.س`;
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}

export function calculateSavingsPercent(
  price: number | null,
  originalPrice?: number
): number | null {
  if (price === null || !originalPrice || originalPrice <= price || originalPrice <= 0) {
    return null;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getHighestBid(listing: Listing): number | null {
  const bids = listing.comments
    .map((c) => c.bidAmount)
    .filter((b): b is number => typeof b === 'number' && b > 0);
  if (bids.length === 0) return null;
  return Math.max(...bids);
}

export function formatRelativeTime(isoDate: string): string {
  const now = Date.now();
  const then = new Date(isoDate).getTime();
  const diffMin = Math.max(0, Math.floor((now - then) / 60000));

  if (diffMin < 1) return 'الآن';
  if (diffMin < 60) {
    if (diffMin === 1) return 'قبل دقيقة';
    if (diffMin === 2) return 'قبل دقيقتين';
    if (diffMin <= 10) return `قبل ${diffMin} دقائق`;
    return `قبل ${diffMin} دقيقة`;
  }

  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) {
    if (diffHrs === 1) return 'قبل ساعة';
    if (diffHrs === 2) return 'قبل ساعتين';
    if (diffHrs <= 10) return `قبل ${diffHrs} ساعات`;
    return `قبل ${diffHrs} ساعة`;
  }

  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays === 1) return 'أمس';
  if (diffDays === 2) return 'قبل يومين';
  if (diffDays <= 10) return `قبل ${diffDays} أيام`;
  return `قبل ${diffDays} يوماً`;
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function generateListingCode(): string {
  return String(Math.floor(100000 + Math.random() * 899999));
}

export function normalizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('05')) {
    return `966${digits.slice(1)}`;
  }
  if (digits.startsWith('5') && digits.length === 9) {
    return `966${digits}`;
  }
  return digits;
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

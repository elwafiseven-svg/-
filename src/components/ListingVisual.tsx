import { useState } from 'react';
import {
  Armchair,
  Building2,
  Car,
  Coffee,
  Laptop,
  Watch,
  Wrench,
} from 'lucide-react';
import { CategoryId } from '../types/marketplace';
import { getCategoryShortLabel } from '../utils/format';

interface ListingVisualProps {
  imageUrl?: string;
  title: string;
  category: Exclude<CategoryId, CategoryId.ALL>;
  className?: string;
  isSold?: boolean;
}

const CATEGORY_ICON_MAP: Record<Exclude<CategoryId, CategoryId.ALL>, typeof Car> = {
  [CategoryId.CARS]: Car,
  [CategoryId.REAL_ESTATE]: Building2,
  [CategoryId.ELECTRONICS]: Laptop,
  [CategoryId.APPLIANCES]: Coffee,
  [CategoryId.FURNITURE]: Armchair,
  [CategoryId.WATCHES]: Watch,
  [CategoryId.EQUIPMENT]: Wrench,
};

const CATEGORY_BG_MAP: Record<Exclude<CategoryId, CategoryId.ALL>, string> = {
  [CategoryId.CARS]: 'from-[#EDF2F4] to-[#E2E8EC] text-[#354B57]',
  [CategoryId.REAL_ESTATE]: 'from-[#F1EFEA] to-[#E5E1D8] text-[#4C4538]',
  [CategoryId.ELECTRONICS]: 'from-[#EEF1F5] to-[#E1E6EE] text-[#334155]',
  [CategoryId.APPLIANCES]: 'from-[#F2EEEA] to-[#E6DFD8] text-[#534338]',
  [CategoryId.FURNITURE]: 'from-[#F3F1EC] to-[#E7E3DA] text-[#4A463B]',
  [CategoryId.WATCHES]: 'from-[#EFEFEF] to-[#E2E4E6] text-[#374151]',
  [CategoryId.EQUIPMENT]: 'from-[#EDF2F0] to-[#DFE8E5] text-[#2F4B43]',
};

export function ListingVisual({
  imageUrl,
  title,
  category,
  className = '',
  isSold = false,
}: ListingVisualProps) {
  const [hasError, setHasError] = useState(false);
  const Icon = CATEGORY_ICON_MAP[category];
  const fallbackTheme = CATEGORY_BG_MAP[category];

  return (
    <div
      className={`relative overflow-hidden bg-[#ECEEF0] ${className}`}
    >
      {imageUrl && !hasError ? (
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] ${
            isSold ? 'grayscale opacity-75' : ''
          }`}
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br p-6 text-center ${fallbackTheme} ${
            isSold ? 'grayscale opacity-75' : ''
          }`}
        >
          <Icon className="mb-3 h-10 w-10 stroke-[1.5] opacity-80" aria-hidden="true" />
          <span className="font-display text-sm font-semibold tracking-tight opacity-90">
            {getCategoryShortLabel(category)}
          </span>
          <span className="mt-1 line-clamp-1 max-w-[85%] text-xs opacity-65">
            {title}
          </span>
        </div>
      )}

      {isSold && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/45">
          <span className="bg-white px-4 py-1.5 font-display text-sm font-semibold text-[#111827] shadow-sm">
            تم البيع
          </span>
        </div>
      )}
    </div>
  );
}

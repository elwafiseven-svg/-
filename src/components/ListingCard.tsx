import { Heart, MessageCircle } from 'lucide-react';
import { Listing, ViewMode } from '../types/marketplace';
import {
  calculateSavingsPercent,
  formatPrice,
  formatRelativeTime,
  getCategoryShortLabel,
  getHighestBid,
} from '../utils/format';
import { ListingVisual } from './ListingVisual';

interface ListingCardProps {
  listing: Listing;
  viewMode: ViewMode;
  isFavorite: boolean;
  onOpen: (listing: Listing) => void;
  onToggleFavorite: (listingId: string) => void;
}

export function ListingCard({
  listing,
  viewMode,
  isFavorite,
  onOpen,
  onToggleFavorite,
}: ListingCardProps) {
  const savings = calculateSavingsPercent(listing.price, listing.originalPrice);
  const highestBid = getHighestBid(listing);

  if (viewMode === ViewMode.LIST) {
    return (
      <article className="group flex gap-4 border-b border-[#E5E7EB] bg-white px-4 py-4 transition-colors hover:bg-[#FAFBFB] sm:gap-5 sm:px-5">
        <button
          type="button"
          onClick={() => onOpen(listing)}
          className="h-24 w-32 shrink-0 overflow-hidden rounded-lg sm:h-28 sm:w-40 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label={`عرض تفاصيل ${listing.title}`}
        >
          <ListingVisual
            imageUrl={listing.imageUrl}
            title={listing.title}
            category={listing.category}
            isSold={listing.isSold}
            className="h-full w-full"
          />
        </button>

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => onOpen(listing)}
                className="text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <h3 className="line-clamp-2 font-display text-[15px] font-semibold leading-snug text-[#111827] transition-colors group-hover:text-[#0F6E56] sm:text-base">
                  {listing.title}
                </h3>
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(listing.id)}
                aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors cursor-pointer hover:bg-[#F3F4F6] ${
                  isFavorite ? 'text-[#B91C1C]' : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                <Heart
                  className={`h-[18px] w-[18px] ${isFavorite ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B7280]">
              <span>{getCategoryShortLabel(listing.category)}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.city}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.condition}</span>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeTime(listing.createdAt)}</span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span className="font-display text-base font-bold tabular-nums text-[#111827] sm:text-[17px]">
                {formatPrice(listing.price)}
              </span>
              {listing.originalPrice && listing.price !== null && listing.originalPrice > listing.price && (
                <span className="text-xs tabular-nums text-[#9CA3AF] line-through">
                  {formatPrice(listing.originalPrice)}
                </span>
              )}
              {savings !== null && (
                <span className="text-xs font-semibold tabular-nums text-[#9A4A06]">
                  وفر {savings}%
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-[#6B7280]">
              <span className="truncate max-w-[130px]">{listing.sellerName}</span>
              {highestBid !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-[#0F6E56] font-medium">
                    سوم {formatPrice(highestBid)}
                  </span>
                </>
              )}
              {listing.comments.length > 0 && (
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {listing.comments.length}
                </span>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-12px_rgba(17,24,39,0.14)]">
      <button
        type="button"
        onClick={() => onOpen(listing)}
        className="aspect-[4/3] w-full overflow-hidden text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
        aria-label={`عرض تفاصيل ${listing.title}`}
      >
        <ListingVisual
          imageUrl={listing.imageUrl}
          title={listing.title}
          category={listing.category}
          isSold={listing.isSold}
          className="h-full w-full"
        />
      </button>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280]">
          <div className="flex min-w-0 items-center gap-1.5 truncate">
            <span>{getCategoryShortLabel(listing.category)}</span>
            <span aria-hidden="true">·</span>
            <span>{listing.city}</span>
            <span aria-hidden="true">·</span>
            <span>{formatRelativeTime(listing.createdAt)}</span>
          </div>
          <button
            type="button"
            onClick={() => onToggleFavorite(listing.id)}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
            className={`-m-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors cursor-pointer hover:bg-[#F3F4F6] ${
              isFavorite ? 'text-[#B91C1C]' : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpen(listing)}
          className="mt-2 text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <h3 className="line-clamp-2 min-h-[2.75rem] font-display text-[15px] font-semibold leading-snug text-[#111827] transition-colors group-hover:text-[#0F6E56]">
            {listing.title}
          </h3>
        </button>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between gap-2 border-t border-[#F0F1F3] pt-3">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-display text-base font-bold tabular-nums text-[#111827]">
                {formatPrice(listing.price)}
              </span>
              {listing.originalPrice && listing.price !== null && listing.originalPrice > listing.price && (
                <span className="text-xs tabular-nums text-[#9CA3AF] line-through">
                  {formatPrice(listing.originalPrice)}
                </span>
              )}
            </div>
            {savings !== null && (
              <span className="text-xs font-semibold tabular-nums text-[#9A4A06] whitespace-nowrap shrink-0">
                وفر {savings}%
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#6B7280]">
            <span className="truncate">{listing.condition}</span>
            <span className="truncate text-end">
              {highestBid !== null
                ? `أعلى سوم ${formatPrice(highestBid)}`
                : listing.sellerName}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

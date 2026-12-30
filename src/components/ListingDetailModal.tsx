import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Heart,
  MessageSquare,
  Phone,
  Send,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { Listing } from '../types/marketplace';
import {
  calculateSavingsPercent,
  formatNumber,
  formatPrice,
  formatRelativeTime,
  getCategoryLabel,
  getHighestBid,
  normalizePhoneForWhatsApp,
} from '../utils/format';
import { ListingVisual } from './ListingVisual';

interface ListingDetailModalProps {
  listing: Listing;
  similarListings: Listing[];
  isFavorite: boolean;
  defaultUserName: string;
  onClose: () => void;
  onToggleFavorite: (listingId: string) => void;
  onAddComment: (
    listingId: string,
    payload: { author: string; text: string; bidAmount?: number }
  ) => void;
  onStartMessage: (listing: Listing) => void;
  onToggleSold: (listingId: string) => void;
  onDeleteListing: (listingId: string) => void;
  onSelectSimilar: (listing: Listing) => void;
  onNotify: (msg: string) => void;
}

export function ListingDetailModal({
  listing,
  similarListings,
  isFavorite,
  defaultUserName,
  onClose,
  onToggleFavorite,
  onAddComment,
  onStartMessage,
  onToggleSold,
  onDeleteListing,
  onSelectSimilar,
  onNotify,
}: ListingDetailModalProps) {
  const [showPhone, setShowPhone] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [authorName, setAuthorName] = useState(defaultUserName);
  const [commentText, setCommentText] = useState('');
  const [bidInput, setBidInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const savings = calculateSavingsPercent(listing.price, listing.originalPrice);
  const highestBid = getHighestBid(listing);

  const priceRatio = useMemo(() => {
    if (
      listing.price === null ||
      !listing.originalPrice ||
      listing.originalPrice <= 0
    ) {
      return null;
    }
    return Math.min(100, Math.max(8, Math.round((listing.price / listing.originalPrice) * 100)));
  }, [listing.price, listing.originalPrice]);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(listing.sellerPhone);
      onNotify('تم نسخ رقم الجوال');
    } catch {
      onNotify(`رقم الجوال: ${listing.sellerPhone}`);
    }
  };

  const handleShare = async () => {
    const shareText = `${listing.title} — ${formatPrice(listing.price)} (${listing.city}) عبر نصف القيمة`;
    try {
      await navigator.clipboard.writeText(shareText);
      onNotify('تم نسخ بيانات الإعلان للمشاركة');
    } catch {
      onNotify('تعذر النسخ التلقائي، يمكنك نسخ الرابط يدوياً');
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedAuthor = authorName.trim() || 'مشتري مهتم';
    const trimmedText = commentText.trim();
    const numericBid = bidInput.trim() ? Number(bidInput.replace(/[^\d.]/g, '')) : undefined;

    if (!trimmedText && !numericBid) {
      setFormError('اكتب ردك أو أدخل مبلغ السوم قبل الإرسال.');
      return;
    }
    if (numericBid !== undefined && (Number.isNaN(numericBid) || numericBid <= 0)) {
      setFormError('يرجى إدخال مبلغ سوم صحيح.');
      return;
    }

    setFormError(null);
    onAddComment(listing.id, {
      author: trimmedAuthor,
      text:
        trimmedText ||
        `أسوم بـ ${formatPrice(numericBid ?? null)} بعد المعاينة.`,
      bidAmount: numericBid,
    });
    setCommentText('');
    setBidInput('');
    onNotify(numericBid ? 'تمت إضافة السومة بنجاح' : 'تمت إضافة ردك بنجاح');
  };

  const waHref = `https://wa.me/${normalizePhoneForWhatsApp(
    listing.sellerPhone
  )}?text=${encodeURIComponent(`السلام عليكم، أستفسر عن إعلانك رقم ${listing.code}: ${listing.title}`)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-0 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={listing.title}
      onClick={onClose}
    >
      <div
        className="relative my-0 min-h-screen w-full max-w-5xl bg-[#F7F8F9] shadow-2xl sm:my-4 sm:min-h-0 sm:rounded-2xl sm:overflow-hidden animate-soft-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal top bar */}
        <div className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 text-xs text-[#6B7280]">
            <span className="font-medium text-[#374151]">{getCategoryLabel(listing.category)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">رقم الإعلان {listing.code}</span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              aria-label="مشاركة الإعلان"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5563] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827] cursor-pointer"
            >
              <Share2 className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(listing.id)}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-[#F3F4F6] cursor-pointer ${
                isFavorite ? 'text-[#B91C1C]' : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              <Heart className={`h-[18px] w-[18px] ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق التفاصيل"
              className="ms-1 flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5563] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main 2-column content */}
        <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-12">
          {/* Primary gallery + description + replies */}
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
              <div className="aspect-[4/3] w-full">
                <ListingVisual
                  imageUrl={listing.imageUrl}
                  title={listing.title}
                  category={listing.category}
                  isSold={listing.isSold}
                  className="h-full w-full"
                />
              </div>
            </div>

            <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6">
              <h2 className="font-display text-base font-semibold text-[#111827]">
                تفاصيل الإعلان
              </h2>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-[#374151]">
                {listing.description}
              </p>

              {listing.specs && Object.keys(listing.specs).length > 0 && (
                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[#F0F1F3] pt-4 text-sm sm:grid-cols-3">
                  {Object.entries(listing.specs).map(([key, value]) => (
                    <div key={key}>
                      <dt className="text-xs text-[#6B7280]">{key.replace(/_/g, ' ')}</dt>
                      <dd className="mt-0.5 font-medium text-[#111827]">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>

            {/* Public Replies & Bids — Iconic Haraj Section */}
            <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-[#111827]">
                  الردود والسومات
                  <span className="ms-1.5 text-sm font-normal tabular-nums text-[#6B7280]">
                    ({listing.comments.length})
                  </span>
                </h2>
                {highestBid !== null && (
                  <span className="text-xs font-semibold tabular-nums text-[#0F6E56]">
                    أعلى سوم: {formatPrice(highestBid)}
                  </span>
                )}
              </div>

              <div className="mt-4 divide-y divide-[#F0F1F3]">
                {listing.comments.length === 0 ? (
                  <p className="py-5 text-sm text-[#6B7280]">
                    لا توجد ردود أو سومات بعد. كن أول من يستفسر أو يضيف سومته.
                  </p>
                ) : (
                  listing.comments.map((comment) => (
                    <div key={comment.id} className="py-4 first:pt-2 last:pb-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#111827]">
                            {comment.author}
                          </span>
                          {comment.isSellerReply && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#0F6E56] font-medium">صاحب الإعلان</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{formatRelativeTime(comment.createdAt)}</span>
                        </div>
                        {comment.bidAmount && (
                          <span className="font-display text-sm font-bold tabular-nums text-[#0F6E56]">
                            سوم {formatPrice(comment.bidAmount)}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">
                        {comment.text}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {!listing.isSold && (
                <form
                  onSubmit={handleCommentSubmit}
                  className="mt-5 space-y-3 border-t border-[#E5E7EB] pt-5"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="bid-author" className="block text-xs font-medium text-[#4B5563]">
                        الاسم
                      </label>
                      <input
                        id="bid-author"
                        type="text"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="مثال: أبو سعود"
                        className="mt-1 h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F6E56] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="bid-amount" className="block text-xs font-medium text-[#4B5563]">
                        مبلغ السوم بالريال (اختياري)
                      </label>
                      <input
                        id="bid-amount"
                        type="number"
                        min="1"
                        value={bidInput}
                        onChange={(e) => setBidInput(e.target.value)}
                        placeholder="مثال: 4500"
                        className="mt-1 h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm tabular-nums text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F6E56] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="bid-text" className="block text-xs font-medium text-[#4B5563]">
                      رسالتك أو استفسارك
                    </label>
                    <textarea
                      id="bid-text"
                      rows={2}
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="اكتب استفسارك للبائع أو تفاصيل السوم..."
                      className="mt-1 w-full resize-none rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F6E56] focus:outline-none"
                    />
                  </div>
                  {formError && (
                    <p className="text-xs font-medium text-[#B91C1C]">{formError}</p>
                  )}
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111827] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1F2937] cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>إرسال الرد / السوم</span>
                  </button>
                </form>
              )}
            </section>
          </div>

          {/* Contiguous Purchase / Contact Module */}
          <aside className="lg:col-span-5">
            <div className="sticky top-20 space-y-5">
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B7280]">
                  <span>{listing.city}{listing.district ? `، ${listing.district}` : ''}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatRelativeTime(listing.createdAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatNumber(listing.views)} مشاهدة</span>
                </div>

                <h1 className="mt-2 font-display text-xl font-bold leading-snug text-[#111827] text-balance">
                  {listing.title}
                </h1>

                <div className="mt-5 border-y border-[#F0F1F3] py-4">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-display text-2xl font-bold tabular-nums text-[#111827]">
                      {formatPrice(listing.price)}
                    </span>
                    {listing.originalPrice &&
                      listing.price !== null &&
                      listing.originalPrice > listing.price && (
                        <span className="text-sm tabular-nums text-[#9CA3AF] line-through">
                          {formatPrice(listing.originalPrice)}
                        </span>
                      )}
                  </div>

                  {savings !== null && priceRatio !== null && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#9A4A06]">
                          أقل بـ {savings}% من القيمة الأصلية
                        </span>
                        <span className="tabular-nums text-[#6B7280]">
                          توفر {formatPrice((listing.originalPrice ?? 0) - (listing.price ?? 0))}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#ECEEF0]">
                        <div
                          className="h-full rounded-full bg-[#0F6E56] transition-all duration-300"
                          style={{ width: `${priceRatio}%` }}
                        />
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-[#6B7280] tabular-nums">
                        <span>السعر المطلوب ({priceRatio}%)</span>
                        <span>السعر جديد (100%)</span>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-[#6B7280]">الحالة</span>
                    <span className="font-medium text-[#111827]">{listing.condition}</span>
                  </div>
                </div>

                {/* Seller row */}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#6B7280]">البائع</p>
                    <p className="font-display text-sm font-semibold text-[#111827]">
                      {listing.sellerName}
                    </p>
                  </div>
                  <span className="text-xs text-[#6B7280]">
                    {listing.isSold ? 'مباع' : 'متاح للمعاينة'}
                  </span>
                </div>

                {/* Actions */}
                <div className="mt-5 space-y-2.5">
                  {!listing.isOwner ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onStartMessage(listing)}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F6E56] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0B5643] cursor-pointer"
                      >
                        <MessageSquare className="h-4 w-4" aria-hidden="true" />
                        <span>مراسلة البائع داخل التطبيق</span>
                      </button>

                      {!showPhone ? (
                        <button
                          type="button"
                          onClick={() => setShowPhone(true)}
                          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-4 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#F9FAFB] cursor-pointer"
                        >
                          <Phone className="h-4 w-4 text-[#0F6E56]" aria-hidden="true" />
                          <span>إظهار رقم الجوال</span>
                        </button>
                      ) : (
                        <div className="flex flex-col gap-2 rounded-lg border border-[#D1D5DB] bg-[#F9FAFB] p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              dir="ltr"
                              className="font-display text-base font-bold tabular-nums text-[#111827]"
                            >
                              {listing.sellerPhone}
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyPhone}
                              className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-[#0F6E56] transition-colors hover:bg-[#ECF6F3] cursor-pointer"
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>نسخ</span>
                            </button>
                          </div>
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-9 items-center justify-center rounded-md bg-white border border-[#E5E7EB] text-xs font-semibold text-[#0F6E56] transition-colors hover:bg-[#ECF6F3]"
                          >
                            فتح محادثة واتساب
                          </a>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onToggleSold(listing.id)}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F6E56] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0B5643] cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {listing.isSold ? 'إعادة الإعلان كمتاح' : 'تحديد الإعلان كمباع'}
                        </span>
                      </button>
                      {!confirmDelete ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(true)}
                          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>حذف الإعلان</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-2.5">
                          <span className="flex-1 text-xs font-medium text-[#991B1B]">
                            تأكيد حذف الإعلان نهائياً؟
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeleteListing(listing.id)}
                            className="rounded-md bg-[#B91C1C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#991B1B] cursor-pointer"
                          >
                            حذف
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(false)}
                            className="rounded-md bg-white px-2.5 py-1.5 text-xs font-medium text-[#374151] border border-[#E5E7EB] cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <p className="mt-4 text-xs leading-relaxed text-[#6B7280]">
                  نصيحة: احرص على معاينة السلعة وفحصها شخصياً في مكان عام قبل إتمام الدفع.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Similar Listings */}
        {similarListings.length > 0 && (
          <div className="border-t border-[#E5E7EB] bg-white px-4 py-6 sm:px-6">
            <h2 className="font-display text-base font-semibold text-[#111827]">
              إعلانات مشابهة
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {similarListings.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSimilar(item)}
                  className="group flex items-center gap-3 rounded-lg border border-[#E5E7EB] p-2.5 text-start transition-colors hover:bg-[#F9FAFB] cursor-pointer"
                >
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-md">
                    <ListingVisual
                      imageUrl={item.imageUrl}
                      title={item.title}
                      category={item.category}
                      isSold={item.isSold}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-semibold text-[#111827] group-hover:text-[#0F6E56]">
                      {item.title}
                    </p>
                    <p className="mt-1 font-display text-sm font-bold tabular-nums text-[#111827]">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

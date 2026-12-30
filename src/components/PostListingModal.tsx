import React, { useMemo, useRef, useState } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { CategoryId, ItemCondition, Listing } from '../types/marketplace';
import {
  calculateSavingsPercent,
  CATEGORIES,
  CITIES,
  generateId,
  generateListingCode,
} from '../utils/format';

interface PostListingModalProps {
  defaultUserName: string;
  defaultUserPhone: string;
  onClose: () => void;
  onPublish: (listing: Listing, sellerName: string, sellerPhone: string) => void;
}

const POST_CATEGORIES = CATEGORIES.filter(
  (c): c is { id: Exclude<CategoryId, CategoryId.ALL>; label: string; shortLabel: string } =>
    c.id !== CategoryId.ALL
);

const POST_CITIES = CITIES.filter((c) => c !== 'الكل');

export function PostListingModal({
  defaultUserName,
  defaultUserPhone,
  onClose,
  onPublish,
}: PostListingModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<CategoryId, CategoryId.ALL>>(CategoryId.ELECTRONICS);
  const [city, setCity] = useState('الرياض');
  const [district, setDistrict] = useState('');
  const [condition, setCondition] = useState<ItemCondition>(ItemCondition.LIKE_NEW);
  const [isNegotiableOnly, setIsNegotiableOnly] = useState(false);
  const [priceInput, setPriceInput] = useState('');
  const [originalPriceInput, setOriginalPriceInput] = useState('');
  const [description, setDescription] = useState('');
  const [sellerName, setSellerName] = useState(defaultUserName);
  const [sellerPhone, setSellerPhone] = useState(defaultUserPhone);
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const liveSavings = useMemo(() => {
    if (isNegotiableOnly) return null;
    const p = Number(priceInput);
    const o = Number(originalPriceInput);
    if (!p || !o) return null;
    return calculateSavingsPercent(p, o);
  }, [isNegotiableOnly, priceInput, originalPriceInput]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('يرجى اختيار ملف صورة صالح.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        setImageDataUrl(compressed);
        setError(null);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const trimmedSeller = sellerName.trim();
    const trimmedPhone = sellerPhone.trim();

    if (trimmedTitle.length < 6) {
      setError('يرجى كتابة عنوان واضح للإعلان (6 أحرف على الأقل).');
      return;
    }
    if (!isNegotiableOnly && (!priceInput || Number(priceInput) <= 0)) {
      setError('أدخل سعر البيع المطلوب أو فعّل خيار «على السوم».');
      return;
    }
    if (trimmedDesc.length < 15) {
      setError('أضف وصفاً مختصراً لحالة السلعة ومواصفاتها (15 حرفاً على الأقل).');
      return;
    }
    if (!trimmedSeller) {
      setError('يرجى إدخال اسم البائع.');
      return;
    }
    if (!trimmedPhone || trimmedPhone.replace(/\D/g, '').length < 9) {
      setError('يرجى إدخال رقم جوال صحيح للتواصل.');
      return;
    }

    const numericOriginal = Number(originalPriceInput);
    const newListing: Listing = {
      id: generateId('lst'),
      code: generateListingCode(),
      title: trimmedTitle,
      description: trimmedDesc,
      category,
      city,
      district: district.trim() || undefined,
      condition,
      price: isNegotiableOnly ? null : Math.round(Number(priceInput)),
      originalPrice: numericOriginal > 0 ? Math.round(numericOriginal) : undefined,
      sellerName: trimmedSeller,
      sellerPhone: trimmedPhone,
      createdAt: new Date().toISOString(),
      views: 1,
      imageUrl: imageDataUrl,
      isOwner: true,
      isSold: false,
      comments: [],
    };

    onPublish(newListing, trimmedSeller, trimmedPhone);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-0 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="إضافة إعلان جديد"
      onClick={onClose}
    >
      <div
        className="relative my-0 min-h-screen w-full max-w-2xl bg-white shadow-2xl sm:my-6 sm:min-h-0 sm:rounded-2xl sm:overflow-hidden animate-soft-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-[#E5E7EB] bg-white px-5">
          <h2 className="font-display text-base font-bold text-[#111827]">
            أضف إعلانك في نصف القيمة
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5563] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          {/* Image upload */}
          <div>
            <label className="block text-sm font-medium text-[#111827]">
              صورة السلعة (اختياري)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            {imageDataUrl ? (
              <div className="relative mt-2 aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F3F4F6]">
                <img
                  src={imageDataUrl}
                  alt="معاينة الصورة"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImageDataUrl(undefined)}
                  className="absolute top-3 start-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#B91C1C] shadow-sm hover:bg-white cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إزالة</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#D1D5DB] bg-[#F9FAFB] px-4 py-7 text-center transition-colors hover:border-[#0F6E56] hover:bg-[#ECF6F3]/40 cursor-pointer"
              >
                <ImagePlus className="h-7 w-7 text-[#6B7280]" aria-hidden="true" />
                <span className="mt-2 text-sm font-medium text-[#374151]">
                  اختر صورة من جهازك
                </span>
                <span className="mt-0.5 text-xs text-[#6B7280]">
                  يتم ضغط الصورة تلقائياً لحفظها بسرعة
                </span>
              </button>
            )}
          </div>

          <div>
            <label htmlFor="post-title" className="block text-sm font-medium text-[#111827]">
              عنوان الإعلان
            </label>
            <input
              id="post-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: شاشة 65 بوصة استخدام 3 أشهر بحالة الجديد"
              className="mt-1.5 h-11 w-full rounded-lg border border-[#D1D5DB] px-3.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F6E56] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="post-cat" className="block text-sm font-medium text-[#111827]">
                القسم
              </label>
              <select
                id="post-cat"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<CategoryId, CategoryId.ALL>)
                }
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm text-[#111827] focus:border-[#0F6E56] focus:outline-none"
              >
                {POST_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="post-cond" className="block text-sm font-medium text-[#111827]">
                الحالة
              </label>
              <select
                id="post-cond"
                value={condition}
                onChange={(e) => setCondition(e.target.value as ItemCondition)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm text-[#111827] focus:border-[#0F6E56] focus:outline-none"
              >
                {Object.values(ItemCondition).map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="post-city" className="block text-sm font-medium text-[#111827]">
                المدينة
              </label>
              <select
                id="post-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm text-[#111827] focus:border-[#0F6E56] focus:outline-none"
              >
                {POST_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="post-district" className="block text-sm font-medium text-[#111827]">
                الحي (اختياري)
              </label>
              <input
                id="post-district"
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="مثال: حي الياسمين"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D1D5DB] px-3.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F6E56] focus:outline-none"
              />
            </div>
          </div>

          {/* Pricing section */}
          <div className="border-y border-[#E5E7EB] py-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[#111827]">التسعير</span>
              <label className="inline-flex items-center gap-2 text-sm text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNegotiableOnly}
                  onChange={(e) => setIsNegotiableOnly(e.target.checked)}
                  className="h-4 w-4 accent-[#0F6E56]"
                />
                <span>على السوم</span>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="post-price" className="block text-xs font-medium text-[#4B5563]">
                  سعر البيع المطلوب (ر.س)
                </label>
                <input
                  id="post-price"
                  type="number"
                  min="1"
                  disabled={isNegotiableOnly}
                  value={isNegotiableOnly ? '' : priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  placeholder={isNegotiableOnly ? 'على السوم' : 'مثال: 1800'}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D1D5DB] px-3.5 text-sm tabular-nums text-[#111827] placeholder:text-[#9CA3AF] disabled:bg-[#F3F4F6] focus:border-[#0F6E56] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="post-orig" className="block text-xs font-medium text-[#4B5563]">
                  القيمة الأصلية جديد (اختياري)
                </label>
                <input
                  id="post-orig"
                  type="number"
                  min="1"
                  value={originalPriceInput}
                  onChange={(e) => setOriginalPriceInput(e.target.value)}
                  placeholder="مثال: 3800"
                  className="mt-1 h-11 w-full rounded-lg border border-[#D1D5DB] px-3.5 text-sm tabular-nums text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F6E56] focus:outline-none"
                />
              </div>
            </div>

            {liveSavings !== null && (
              <p className="text-xs font-semibold text-[#0F6E56] tabular-nums">
                نسبة التوفير المحسوبة تلقائياً للمشتري: {liveSavings}%
                {liveSavings >= 40 ? ' — سيظهر الإعلان ضمن عروض نصف القيمة!' : ''}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="post-desc" className="block text-sm font-medium text-[#111827]">
              الوصف الكامل
            </label>
            <textarea
              id="post-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اذكر مدة الاستخدام، الملحقات المتوفرة، الضمان، وأي ملاحظات بشفافية..."
              className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] px-3.5 py-2.5 text-sm leading-relaxed text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F6E56] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="post-seller" className="block text-sm font-medium text-[#111827]">
                اسم البائع
              </label>
              <input
                id="post-seller"
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                placeholder="مثال: محمد العلي"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D1D5DB] px-3.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F6E56] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="post-phone" className="block text-sm font-medium text-[#111827]">
                رقم الجوال
              </label>
              <input
                id="post-phone"
                type="tel"
                dir="ltr"
                value={sellerPhone}
                onChange={(e) => setSellerPhone(e.target.value)}
                placeholder="05xxxxxxxx"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D1D5DB] px-3.5 text-end text-sm tabular-nums text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F6E56] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-lg border border-[#D1D5DB] bg-white px-5 text-sm font-medium text-[#374151] transition-colors hover:bg-[#F9FAFB] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="h-11 rounded-lg bg-[#0F6E56] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#0B5643] cursor-pointer"
            >
              نشر الإعلان
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

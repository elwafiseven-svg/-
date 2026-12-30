import { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ActiveTab,
  CategoryId,
  Conversation,
  Listing,
  SortOption,
  ViewMode,
} from './types/marketplace';
import { SEED_CONVERSATIONS, SEED_LISTINGS } from './data/seed';
import {
  calculateSavingsPercent,
  CATEGORIES,
  CITIES,
  formatPrice,
  generateId,
  readStorage,
  writeStorage,
} from './utils/format';
import { Header } from './components/Header';
import { ListingCard } from './components/ListingCard';
import { ListingDetailModal } from './components/ListingDetailModal';
import { PostListingModal } from './components/PostListingModal';
import { MessagesView } from './components/MessagesView';
import { Toast } from './components/Toast';

const STORAGE_KEYS = {
  LISTINGS: 'nisf_qima_listings_v1',
  FAVORITES: 'nisf_qima_favorites_v1',
  CONVERSATIONS: 'nisf_qima_conversations_v1',
  PROFILE: 'nisf_qima_profile_v1',
};

export default function App() {
  const [listings, setListings] = useState<Listing[]>(() =>
    readStorage<Listing[]>(STORAGE_KEYS.LISTINGS, SEED_LISTINGS)
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.FAVORITES, ['lst_sedan_01'])
  );
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    readStorage<Conversation[]>(STORAGE_KEYS.CONVERSATIONS, SEED_CONVERSATIONS)
  );
  const [profile, setProfile] = useState<{ name: string; phone: string }>(() =>
    readStorage<{ name: string; phone: string }>(STORAGE_KEYS.PROFILE, {
      name: '',
      phone: '',
    })
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>(ActiveTab.MARKET);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>(CategoryId.ALL);
  const [selectedCity, setSelectedCity] = useState<string>('الكل');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyHalfValue, setOnlyHalfValue] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>(SortOption.NEWEST);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.GRID);

  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState<boolean>(false);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.LISTINGS, listings);
  }, [listings]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.FAVORITES, favorites);
  }, [favorites]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CONVERSATIONS, conversations);
  }, [conversations]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  const notify = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2800);
  };

  const selectedListing = useMemo(
    () => listings.find((l) => l.id === selectedListingId) ?? null,
    [listings, selectedListingId]
  );

  const unreadMessagesCount = useMemo(
    () => conversations.filter((c) => c.unread).length,
    [conversations]
  );

  const myListingsCount = useMemo(
    () => listings.filter((l) => l.isOwner).length,
    [listings]
  );

  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const base = listings.filter((item) => {
      if (activeTab === ActiveTab.FAVORITES && !favorites.includes(item.id)) {
        return false;
      }
      if (activeTab === ActiveTab.MY_LISTINGS && !item.isOwner) {
        return false;
      }
      if (activeTab === ActiveTab.MARKET) {
        if (selectedCategory !== CategoryId.ALL && item.category !== selectedCategory) {
          return false;
        }
        if (selectedCity !== 'الكل' && item.city !== selectedCity) {
          return false;
        }
        if (onlyHalfValue) {
          const pct = calculateSavingsPercent(item.price, item.originalPrice);
          if (pct === null || pct < 45) return false;
        }
      }
      if (query) {
        const haystack = `${item.title} ${item.description} ${item.city} ${item.sellerName} ${item.code}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...base];
    sorted.sort((a, b) => {
      if (sortBy === SortOption.HIGHEST_SAVINGS) {
        const sa = calculateSavingsPercent(a.price, a.originalPrice) ?? -1;
        const sb = calculateSavingsPercent(b.price, b.originalPrice) ?? -1;
        return sb - sa;
      }
      if (sortBy === SortOption.PRICE_LOW) {
        return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER);
      }
      if (sortBy === SortOption.PRICE_HIGH) {
        return (b.price ?? -1) - (a.price ?? -1);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return sorted;
  }, [listings, favorites, activeTab, selectedCategory, selectedCity, searchQuery, onlyHalfValue, sortBy]);

  const similarListings = useMemo(() => {
    if (!selectedListing) return [];
    return listings.filter(
      (l) => l.id !== selectedListing.id && l.category === selectedListing.category
    );
  }, [listings, selectedListing]);

  const hasActiveFilters =
    selectedCategory !== CategoryId.ALL ||
    selectedCity !== 'الكل' ||
    onlyHalfValue ||
    Boolean(searchQuery.trim());

  const resetFilters = () => {
    setSelectedCategory(CategoryId.ALL);
    setSelectedCity('الكل');
    setOnlyHalfValue(false);
    setSearchQuery('');
    setSortBy(SortOption.NEWEST);
  };

  const handleOpenListing = (listing: Listing) => {
    setSelectedListingId(listing.id);
    setListings((prev) =>
      prev.map((item) =>
        item.id === listing.id ? { ...item, views: item.views + 1 } : item
      )
    );
  };

  const handleToggleFavorite = (listingId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(listingId);
      notify(exists ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة');
      return exists ? prev.filter((id) => id !== listingId) : [listingId, ...prev];
    });
  };

  const handleAddComment = (
    listingId: string,
    payload: { author: string; text: string; bidAmount?: number }
  ) => {
    if (payload.author && !profile.name) {
      setProfile((prev) => ({ ...prev, name: payload.author }));
    }
    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== listingId) return item;
        return {
          ...item,
          comments: [
            ...item.comments,
            {
              id: generateId('c'),
              author: payload.author,
              text: payload.text,
              bidAmount: payload.bidAmount,
              createdAt: new Date().toISOString(),
              isSellerReply: Boolean(item.isOwner),
            },
          ],
        };
      })
    );
  };

  const handlePublishListing = (
    newListing: Listing,
    sellerName: string,
    sellerPhone: string
  ) => {
    setListings((prev) => [newListing, ...prev]);
    setProfile({ name: sellerName, phone: sellerPhone });
    setIsPostModalOpen(false);
    setActiveTab(ActiveTab.MARKET);
    resetFilters();
    setSelectedListingId(newListing.id);
    notify('تم نشر إعلانك بنجاح');
  };

  const handleToggleSold = (listingId: string) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== listingId) return item;
        const nextSold = !item.isSold;
        notify(nextSold ? 'تم تحديث الحالة إلى: تم البيع' : 'تمت إعادة الإعلان كمتاح');
        return { ...item, isSold: nextSold };
      })
    );
  };

  const handleDeleteListing = (listingId: string) => {
    setListings((prev) => prev.filter((item) => item.id !== listingId));
    setFavorites((prev) => prev.filter((id) => id !== listingId));
    setSelectedListingId(null);
    notify('تم حذف الإعلان');
  };

  const handleStartMessage = (listing: Listing) => {
    const existing = conversations.find((c) => c.listingId === listing.id);
    if (existing) {
      setSelectedConversationId(existing.id);
      setConversations((prev) =>
        prev.map((c) => (c.id === existing.id ? { ...c, unread: false } : c))
      );
    } else {
      const newConv: Conversation = {
        id: generateId('conv'),
        listingId: listing.id,
        listingTitle: listing.title,
        listingPrice: listing.price,
        listingImageUrl: listing.imageUrl,
        sellerName: listing.sellerName,
        sellerPhone: listing.sellerPhone,
        updatedAt: new Date().toISOString(),
        unread: false,
        messages: [
          {
            id: generateId('m'),
            sender: 'me',
            text: `السلام عليكم، هل إعلان «${listing.title}» (${formatPrice(listing.price)}) ما زال متوفراً؟`,
            createdAt: new Date().toISOString(),
          },
        ],
      };
      setConversations((prev) => [newConv, ...prev]);
      setSelectedConversationId(newConv.id);
    }
    setSelectedListingId(null);
    setActiveTab(ActiveTab.MESSAGES);
  };

  const handleSelectConversation = (convId: string) => {
    setSelectedConversationId(convId);
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unread: false } : c))
    );
  };

  const handleSendMessage = (convId: string, text: string) => {
    const now = new Date().toISOString();
    setConversations((prev) =>
      prev
        .map((c) => {
          if (c.id !== convId) return c;
          return {
            ...c,
            updatedAt: now,
            messages: [
              ...c.messages,
              { id: generateId('m'), sender: 'me' as const, text, createdAt: now },
            ],
          };
        })
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    );
  };

  const handleOpenListingById = (listingId: string) => {
    const found = listings.find((l) => l.id === listingId);
    if (found) {
      handleOpenListing(found);
    } else {
      notify('هذا الإعلان لم يعد متوفراً');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F9] pb-16 md:pb-0">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenPostModal={() => setIsPostModalOpen(true)}
        favoritesCount={favorites.length}
        unreadMessagesCount={unreadMessagesCount}
        myListingsCount={myListingsCount}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === ActiveTab.MARKET && (
          <>
            {/* Focused Editorial Intro + Search Strip */}
            <section className="mb-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="max-w-xl">
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#111827] text-balance sm:text-[32px] sm:leading-tight">
                    اشترِ وبِع بوضوح وبسعرها العادل
                  </h1>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563] sm:text-[15px]">
                    قارن سعر كل سلعة بقيمتها الأصلية، سوّم مباشرة في الردود، وتواصل مع البائع دون وسطاء.
                  </p>
                </div>

                {/* Search + City bar */}
                <div className="flex w-full flex-col gap-2.5 sm:flex-row md:w-auto md:min-w-[440px]">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث عن سيارة، جوال، عقار، أثاث..."
                      className="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white ps-10 pe-3.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F6E56] focus:outline-none"
                    />
                  </div>
                  <div className="relative sm:w-36">
                    <MapPin
                      className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                      aria-hidden="true"
                    />
                    <select
                      aria-label="تصفية حسب المدينة"
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white ps-9 pe-3 text-sm text-[#111827] focus:border-[#0F6E56] focus:outline-none"
                    >
                      {CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city === 'الكل' ? 'كل المدن' : city}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Category Tabs & Smart Toolbar */}
              <div className="mt-6 flex flex-col gap-3 border-b border-[#E5E7EB] pb-3 lg:flex-row lg:items-center lg:justify-between">
                <div
                  role="tablist"
                  aria-label="الأقسام"
                  className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0"
                >
                  {CATEGORIES.map((cat) => {
                    const isActive = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`rounded-lg px-3 py-1.5 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#0F6E56] font-semibold text-white'
                            : 'text-[#4B5563] hover:bg-[#ECEEF0] hover:text-[#111827]'
                        }`}
                      >
                        {cat.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setOnlyHalfValue((v) => !v)}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      onlyHalfValue
                        ? 'border-[#0F6E56] bg-[#ECF6F3] text-[#0F6E56]'
                        : 'border-[#D1D5DB] bg-white text-[#374151] hover:bg-[#F9FAFB]'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>نصف القيمة أو أقل</span>
                  </button>

                  <select
                    aria-label="ترتيب الإعلانات"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="h-9 rounded-lg border border-[#D1D5DB] bg-white px-2.5 text-xs font-medium text-[#374151] focus:border-[#0F6E56] focus:outline-none"
                  >
                    <option value={SortOption.NEWEST}>الأحدث</option>
                    <option value={SortOption.HIGHEST_SAVINGS}>الأعلى توفيراً</option>
                    <option value={SortOption.PRICE_LOW}>الأقل سعراً</option>
                    <option value={SortOption.PRICE_HIGH}>الأعلى سعراً</option>
                  </select>

                  <div className="flex items-center rounded-lg border border-[#D1D5DB] bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode(ViewMode.GRID)}
                      aria-label="عرض بطاقات"
                      aria-pressed={viewMode === ViewMode.GRID}
                      className={`flex h-7 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                        viewMode === ViewMode.GRID
                          ? 'bg-[#111827] text-white'
                          : 'text-[#6B7280] hover:text-[#111827]'
                      }`}
                    >
                      <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode(ViewMode.LIST)}
                      aria-label="عرض قائمة"
                      aria-pressed={viewMode === ViewMode.LIST}
                      className={`flex h-7 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                        viewMode === ViewMode.LIST
                          ? 'bg-[#111827] text-white'
                          : 'text-[#6B7280] hover:text-[#111827]'
                      }`}
                    >
                      <List className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Result count row */}
              <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#6B7280]">
                <span className="tabular-nums">
                  {filteredListings.length} إعلان متاح
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 font-medium text-[#0F6E56] hover:underline cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>مسح التصفية</span>
                  </button>
                )}
              </div>
            </section>

            {/* Listings Feed */}
            {filteredListings.length === 0 ? (
              <div className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-16 text-center">
                <p className="font-display text-base font-semibold text-[#111827]">
                  لم نجد إعلانات مطابقة لخيارات البحث الحالية
                </p>
                <p className="mt-1.5 text-sm text-[#6B7280]">
                  جرّب تغيير المدينة أو إزالة فلتر «نصف القيمة أو أقل».
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 h-10 rounded-lg bg-[#0F6E56] px-5 text-sm font-semibold text-white hover:bg-[#0B5643] cursor-pointer"
                >
                  عرض جميع الإعلانات
                </button>
              </div>
            ) : viewMode === ViewMode.GRID ? (
              <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredListings.map((item) => (
                  <ListingCard
                    key={item.id}
                    listing={item}
                    viewMode={ViewMode.GRID}
                    isFavorite={favorites.includes(item.id)}
                    onOpen={handleOpenListing}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </section>
            ) : (
              <section className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
                {filteredListings.map((item) => (
                  <ListingCard
                    key={item.id}
                    listing={item}
                    viewMode={ViewMode.LIST}
                    isFavorite={favorites.includes(item.id)}
                    onOpen={handleOpenListing}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </section>
            )}

            {/* Quiet How-It-Works Strip */}
            <section className="mt-14 border-t border-[#E5E7EB] pt-10">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                <div>
                  <h2 className="font-display text-sm font-semibold text-[#111827]">
                    01. مقارنة واضحة بالسعر الأصلي
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                    يعرض البائع سعر البيع بجوار القيمة الأصلية للسلعة لتعرف حجم التوفير الحقيقي من النظرة الأولى.
                  </p>
                </div>
                <div>
                  <h2 className="font-display text-sm font-semibold text-[#111827]">
                    02. سومات علنية وشفافة
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                    شارك استفسارك أو سومك تحت الإعلان مباشرة ليطلع البائع والمشترون على أعلى سعر وصلت إليه السلعة.
                  </p>
                </div>
                <div>
                  <h2 className="font-display text-sm font-semibold text-[#111827]">
                    03. تواصل مباشر بدون عمولات مخفية
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                    راسل البائع داخل التطبيق أو تواصل معه عبر الجوال والواتساب لاتفاق سريع ومعاينة مباشرة.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === ActiveTab.FAVORITES && (
          <section>
            <div className="mb-6 flex items-end justify-between gap-4 border-b border-[#E5E7EB] pb-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#111827]">المفضلة</h1>
                <p className="mt-1 text-sm text-[#6B7280] tabular-nums">
                  {favorites.length} إعلان محفوظ للمتابعة
                </p>
              </div>
            </div>
            {filteredListings.length === 0 ? (
              <div className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-16 text-center">
                <Heart className="mx-auto h-10 w-10 text-[#9CA3AF]" aria-hidden="true" />
                <h2 className="mt-4 font-display text-lg font-semibold text-[#111827]">
                  قائمة المفضلة فارغة
                </h2>
                <p className="mt-1.5 text-sm text-[#6B7280]">
                  احفظ الإعلانات التي تهمك لتعود إليها بسرعة وتقارن أسعارها.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab(ActiveTab.MARKET)}
                  className="mt-5 h-10 rounded-lg bg-[#0F6E56] px-5 text-sm font-semibold text-white hover:bg-[#0B5643] cursor-pointer"
                >
                  تصفح السوق
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredListings.map((item) => (
                  <ListingCard
                    key={item.id}
                    listing={item}
                    viewMode={ViewMode.GRID}
                    isFavorite={favorites.includes(item.id)}
                    onOpen={handleOpenListing}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === ActiveTab.MESSAGES && (
          <section>
            <div className="mb-6 border-b border-[#E5E7EB] pb-4">
              <h1 className="font-display text-2xl font-bold text-[#111827]">الرسائل</h1>
              <p className="mt-1 text-sm text-[#6B7280]">
                محادثاتك المباشرة مع البائعين حول الإعلانات
              </p>
            </div>
            <MessagesView
              conversations={conversations}
              selectedConversationId={selectedConversationId}
              onSelectConversation={handleSelectConversation}
              onSendMessage={handleSendMessage}
              onOpenListingById={handleOpenListingById}
            />
          </section>
        )}

        {activeTab === ActiveTab.MY_LISTINGS && (
          <section>
            <div className="mb-6 flex items-end justify-between gap-4 border-b border-[#E5E7EB] pb-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#111827]">إعلاناتي</h1>
                <p className="mt-1 text-sm text-[#6B7280] tabular-nums">
                  {myListingsCount} إعلان قمت بنشره
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPostModalOpen(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0F6E56] px-4 text-sm font-semibold text-white hover:bg-[#0B5643] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>إعلان جديد</span>
              </button>
            </div>
            {filteredListings.length === 0 ? (
              <div className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-16 text-center">
                <h2 className="font-display text-lg font-semibold text-[#111827]">
                  لم تنشر أي إعلان بعد
                </h2>
                <p className="mt-1.5 text-sm text-[#6B7280]">
                  أضف سلعتك خلال دقيقة وحدد سعرها الأصلي وسعر البيع لتصل للمهتمين فوراً.
                </p>
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(true)}
                  className="mt-5 h-10 rounded-lg bg-[#0F6E56] px-5 text-sm font-semibold text-white hover:bg-[#0B5643] cursor-pointer"
                >
                  أضف إعلانك الأول
                </button>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
                {filteredListings.map((item) => (
                  <ListingCard
                    key={item.id}
                    listing={item}
                    viewMode={ViewMode.LIST}
                    isFavorite={favorites.includes(item.id)}
                    onOpen={handleOpenListing}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="mt-10 border-t border-[#E5E7EB] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-[#6B7280] sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold text-[#111827]">نصف القيمة</span>
            <span aria-hidden="true">·</span>
            <span>سوق الإعلانات المبوبة والصفقات الذكية</span>
          </div>
          <p>تحفظ بياناتك وإعلاناتك محلياً على هذا المتصفح</p>
        </div>
      </footer>

      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          similarListings={similarListings}
          isFavorite={favorites.includes(selectedListing.id)}
          defaultUserName={profile.name}
          onClose={() => setSelectedListingId(null)}
          onToggleFavorite={handleToggleFavorite}
          onAddComment={handleAddComment}
          onStartMessage={handleStartMessage}
          onToggleSold={handleToggleSold}
          onDeleteListing={handleDeleteListing}
          onSelectSimilar={handleOpenListing}
          onNotify={notify}
        />
      )}

      {isPostModalOpen && (
        <PostListingModal
          defaultUserName={profile.name}
          defaultUserPhone={profile.phone}
          onClose={() => setIsPostModalOpen(false)}
          onPublish={handlePublishListing}
        />
      )}

      <Toast message={toastMessage} />
    </div>
  );
}

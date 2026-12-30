import { Heart, MessageSquare, Plus, Store, User } from 'lucide-react';
import { ActiveTab } from '../types/marketplace';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenPostModal: () => void;
  favoritesCount: number;
  unreadMessagesCount: number;
  myListingsCount: number;
}

export function Header({
  activeTab,
  onSelectTab,
  onOpenPostModal,
  favoritesCount,
  unreadMessagesCount,
  myListingsCount,
}: HeaderProps) {
  const navItems: { id: ActiveTab; label: string; count?: number; icon: typeof Store }[] = [
    { id: ActiveTab.MARKET, label: 'السوق', icon: Store },
    { id: ActiveTab.FAVORITES, label: 'المفضلة', count: favoritesCount, icon: Heart },
    { id: ActiveTab.MESSAGES, label: 'الرسائل', count: unreadMessagesCount, icon: MessageSquare },
    { id: ActiveTab.MY_LISTINGS, label: 'إعلاناتي', count: myListingsCount, icon: User },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand title — single line wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab(ActiveTab.MARKET)}
            className="font-display text-xl font-bold tracking-tight text-[#111827] transition-colors hover:text-[#0F6E56] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            نصف القيمة
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 ${
                    isActive
                      ? 'text-[#0F6E56] font-semibold'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  <span>{item.label}</span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className="ms-1.5 text-xs tabular-nums text-[#6B7280]">
                      ({item.count})
                    </span>
                  )}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#0F6E56]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={onOpenPostModal}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0F6E56] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0B5643] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>أضف إعلانك</span>
          </button>
        </div>
      </header>

      {/* Mobile bottom navigation — keeps combined sticky chrome under 15% of viewport */}
      <nav
        aria-label="التنقل السريع"
        className="fixed inset-x-0 bottom-0 z-40 grid h-14 grid-cols-4 border-t border-[#E5E7EB] bg-white md:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-[#0F6E56] font-semibold' : 'text-[#6B7280]'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              <span>
                {item.label}
                {typeof item.count === 'number' && item.count > 0 ? ` (${item.count})` : ''}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

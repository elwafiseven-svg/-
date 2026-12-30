import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, MessageSquare, Send } from 'lucide-react';
import { Conversation } from '../types/marketplace';
import { formatPrice, formatRelativeTime } from '../utils/format';

interface MessagesViewProps {
  conversations: Conversation[];
  selectedConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onSendMessage: (conversationId: string, text: string) => void;
  onOpenListingById: (listingId: string) => void;
}

export function MessagesView({
  conversations,
  selectedConversationId,
  onSelectConversation,
  onSendMessage,
  onOpenListingById,
}: MessagesViewProps) {
  const [draft, setDraft] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(Boolean(selectedConversationId));
  const endRef = useRef<HTMLDivElement>(null);

  const activeConversation =
    conversations.find((c) => c.id === selectedConversationId) ?? conversations[0] ?? null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !activeConversation) return;
    onSendMessage(activeConversation.id, trimmed);
    setDraft('');
  };

  if (conversations.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[#E5E7EB] bg-white px-6 py-16 text-center">
        <MessageSquare className="mx-auto h-10 w-10 text-[#9CA3AF]" aria-hidden="true" />
        <h2 className="mt-4 font-display text-lg font-semibold text-[#111827]">
          لا توجد محادثات بعد
        </h2>
        <p className="mt-1.5 text-sm text-[#6B7280]">
          افتح أي إعلان واضغط على «مراسلة البائع داخل التطبيق» لبدء محادثة مباشرة.
        </p>
      </div>
    );
  }

  return (
    <div className="grid min-h-[540px] grid-cols-1 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white md:grid-cols-12">
      {/* Conversations list */}
      <aside
        className={`border-b border-[#E5E7EB] md:col-span-4 md:border-b-0 md:border-e ${
          mobileShowThread ? 'hidden md:block' : 'block'
        }`}
      >
        <div className="border-b border-[#E5E7EB] px-4 py-3.5">
          <h2 className="font-display text-base font-semibold text-[#111827]">
            الرسائل
            <span className="ms-1.5 text-xs font-normal tabular-nums text-[#6B7280]">
              ({conversations.length})
            </span>
          </h2>
        </div>

        <div className="divide-y divide-[#F0F1F3]">
          {conversations.map((conv) => {
            const isSelected = activeConversation?.id === conv.id;
            const lastMsg = conv.messages[conv.messages.length - 1];
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => {
                  onSelectConversation(conv.id);
                  setMobileShowThread(true);
                }}
                className={`w-full px-4 py-3.5 text-start transition-colors cursor-pointer ${
                  isSelected ? 'bg-[#ECF6F3]/60' : 'hover:bg-[#F9FAFB]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={`truncate text-sm ${
                      conv.unread ? 'font-bold text-[#111827]' : 'font-semibold text-[#111827]'
                    }`}
                  >
                    {conv.sellerName}
                  </span>
                  <span className="shrink-0 text-[11px] text-[#6B7280]">
                    {formatRelativeTime(conv.updatedAt)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#0F6E56]">{conv.listingTitle}</p>
                {lastMsg && (
                  <p className="mt-1 truncate text-xs text-[#6B7280]">
                    {lastMsg.sender === 'me' ? 'أنت: ' : ''}
                    {lastMsg.text}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Active thread */}
      <section
        className={`flex flex-col md:col-span-8 ${
          mobileShowThread ? 'flex' : 'hidden md:flex'
        }`}
      >
        {activeConversation && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileShowThread(false)}
                  aria-label="العودة للمحادثات"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4B5563] hover:bg-[#F3F4F6] md:hidden cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-semibold text-[#111827]">
                    {activeConversation.sellerName}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenListingById(activeConversation.listingId)}
                    className="truncate text-xs text-[#0F6E56] hover:underline cursor-pointer"
                  >
                    {activeConversation.listingTitle} · {formatPrice(activeConversation.listingPrice)}
                  </button>
                </div>
              </div>
              <span dir="ltr" className="hidden text-xs tabular-nums text-[#6B7280] sm:inline">
                {activeConversation.sellerPhone}
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[#F9FAFB] p-4 max-h-[420px]">
              {activeConversation.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'me' ? 'items-start' : 'items-end'
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.sender === 'me'
                        ? 'bg-[#0F6E56] text-white'
                        : 'border border-[#E5E7EB] bg-white text-[#111827]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="mt-1 px-1 text-[11px] text-[#9CA3AF]">
                    {formatRelativeTime(msg.createdAt)}
                  </span>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#E5E7EB] bg-white p-3"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="اكتب رسالتك هنا..."
                className="h-10 flex-1 rounded-lg border border-[#D1D5DB] px-3.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F6E56] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0F6E56] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0B5643] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>إرسال</span>
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

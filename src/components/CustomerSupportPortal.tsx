import { FormEvent, useMemo, useState } from 'react';
import { BookOpen, MessageSquare, Search, Send, ThumbsUp } from 'lucide-react';
import {
  AppRoute,
  CustomerUser,
  KnowledgeBaseArticle,
  Lang,
  OrderReceipt,
  SupportFeedbackEntry,
  SupportTicket,
  SupportTicketCategory,
} from '../types';
import {
  canCustomerAccessTicket,
  filterVisibleMessagesForCustomer,
  suggestKnowledgeArticles,
} from '../utils/supportEngine';

interface CustomerSupportPortalProps {
  lang: Lang;
  mode: 'support' | 'help' | 'faq';
  currentUser: CustomerUser | null;
  orders: OrderReceipt[];
  tickets: SupportTicket[];
  categories: SupportTicketCategory[];
  kbArticles: KnowledgeBaseArticle[];
  onCreateTicket: (params: {
    subject: string;
    description: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    relatedOrderId?: string;
    categoryId: string;
    isGuest: boolean;
  }) => SupportTicket;
  onCustomerReply: (ticketId: string, body: string, authorName: string) => void;
  onReopenTicket: (ticketId: string) => void;
  onSubmitFeedback: (entry: SupportFeedbackEntry) => void;
  onVoteKbHelpful: (articleId: string, helpful: boolean) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CustomerSupportPortal({
  lang,
  mode,
  currentUser,
  orders,
  tickets,
  categories,
  kbArticles,
  onCreateTicket,
  onCustomerReply,
  onReopenTicket,
  onSubmitFeedback,
  onVoteKbHelpful,
  onNavigate,
}: CustomerSupportPortalProps) {
  const [kbSearch, setKbSearch] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [guestName, setGuestName] = useState(currentUser?.fullName ?? '');
  const [guestPhone, setGuestPhone] = useState(currentUser?.phone ?? '');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 'cat-ord-status');
  const [relatedOrderId, setRelatedOrderId] = useState('');
  const [guestTokenLookup, setGuestTokenLookup] = useState('');
  const [createdTicketNotice, setCreatedTicketNotice] = useState<SupportTicket | null>(null);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');
  const [csatRating, setCsatRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [csatComment, setCsatComment] = useState('');

  const publishedArticles = useMemo(
    () =>
      kbArticles.filter(
        (a) =>
          a.status === 'published' &&
          (!kbSearch.trim() ||
            `${a.titleEn} ${a.titleBn} ${a.bodyEn} ${a.bodyBn}`
              .toLowerCase()
              .includes(kbSearch.toLowerCase()))
      ),
    [kbArticles, kbSearch]
  );

  const smartSuggestions = useMemo(
    () => suggestKnowledgeArticles(`${subject} ${description}`, kbArticles, lang),
    [description, kbArticles, lang, subject]
  );

  const myVisibleTickets = useMemo(() => {
    return tickets.filter((t) =>
      canCustomerAccessTicket({
        ticket: t,
        customerId: currentUser?.id,
        customerPhone: currentUser?.phone,
        guestToken: guestTokenLookup.trim() || undefined,
      })
    );
  }, [currentUser, guestTokenLookup, tickets]);

  const activeTicket = useMemo(
    () => myVisibleTickets.find((t) => t.id === selectedTicketId) ?? myVisibleTickets[0] ?? null,
    [myVisibleTickets, selectedTicketId]
  );

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !guestName.trim() || !guestPhone.trim()) return;
    const created = onCreateTicket({
      subject: subject.trim(),
      description: description.trim() || subject.trim(),
      customerName: guestName.trim(),
      customerPhone: guestPhone.trim(),
      customerEmail: currentUser?.email,
      relatedOrderId: relatedOrderId || undefined,
      categoryId,
      isGuest: !currentUser,
    });
    setCreatedTicketNotice(created);
    setSelectedTicketId(created.id);
    if (created.guestAccessToken) setGuestTokenLookup(created.guestAccessToken);
    setSubject('');
    setDescription('');
  };

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#CCE5D4] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#188038]">
            {lang === 'en' ? 'Chal Bari Support & Help Center' : 'চাল বাড়ি সাপোর্ট ও হেল্প সেন্টার'}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#12261B] mt-1">
            {mode === 'faq'
              ? lang === 'en'
                ? 'Frequently Asked Questions'
                : 'সাধারণ জিজ্ঞাসা (FAQ)'
              : mode === 'help'
              ? lang === 'en'
                ? 'Help Center & Guides'
                : 'সহায়তা কেন্দ্র'
              : lang === 'en'
              ? 'Customer Support Portal'
              : 'গ্রাহক সাপোর্ট পোর্টাল'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'track' })}
          className="px-3 py-1.5 rounded-lg border border-[#CCE5D4] bg-white text-xs font-medium text-[#188038] cursor-pointer"
        >
          {lang === 'en' ? 'Track Order' : 'অর্ডার ট্র্যাক করুন'}
        </button>
      </div>

      {/* Knowledge Base Search */}
      <section className="space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#4A6355] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={kbSearch}
            onChange={(e) => setKbSearch(e.target.value)}
            placeholder={lang === 'en' ? 'Search delivery, payment, returns...' : 'ডেলিভারি, পেমেন্ট বা রিটার্ন খুঁজুন...'}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#CCE5D4] rounded-lg"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {publishedArticles.map((art) => (
            <div key={art.id} className="bg-white border border-[#CCE5D4] rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#188038]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{art.category.replace(/_/g, ' ')}</span>
              </div>
              <h2 className="text-sm font-semibold text-[#12261B]">
                {lang === 'bn' ? art.titleBn : art.titleEn}
              </h2>
              <p className="text-xs text-[#4A6355] leading-relaxed">
                {lang === 'bn' ? art.bodyBn : art.bodyEn}
              </p>
              <button
                type="button"
                onClick={() => onVoteKbHelpful(art.id, true)}
                className="inline-flex items-center gap-1 text-[11px] text-[#188038] hover:underline cursor-pointer"
              >
                <ThumbsUp className="w-3 h-3" /> Helpful ({art.helpfulCount})
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Support Ticket Creation & My Tickets */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 bg-white border border-[#CCE5D4] rounded-lg p-5 space-y-3 text-xs"
        >
          <h2 className="text-base font-semibold text-[#12261B]">
            {lang === 'en' ? 'Submit a Support Request' : 'সাপোর্ট টিকিট জমা দিন'}
          </h2>
          <p className="text-[11px] text-[#4A6355]">
            {lang === 'en'
              ? 'Do not include passwords, PINs, or OTPs.'
              : 'কখনও পাসওয়ার্ড, পিন বা ওটিপি শেয়ার করবেন না।'}
          </p>
          <input
            required
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder={lang === 'en' ? 'Your Name' : 'আপনার নাম'}
            className="w-full px-3 py-2 rounded-lg border border-[#CCE5D4]"
          />
          <input
            required
            value={guestPhone}
            onChange={(e) => setGuestPhone(e.target.value)}
            placeholder={lang === 'en' ? 'Phone Number' : 'মোবাইল নম্বর'}
            className="w-full px-3 py-2 rounded-lg border border-[#CCE5D4]"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#CCE5D4] bg-white"
          >
            {categories.filter((c) => c.enabled).map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'bn' ? c.nameBn : c.nameEn}
              </option>
            ))}
          </select>
          <select
            value={relatedOrderId}
            onChange={(e) => setRelatedOrderId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#CCE5D4] bg-white"
          >
            <option value="">{lang === 'en' ? 'Related Order (Optional)' : 'সংশ্লিষ্ট অর্ডার (ঐচ্ছিক)'}</option>
            {orders.slice(0, 10).map((o) => (
              <option key={o.id} value={o.id}>
                #{o.id} — ৳{o.totalBdt}
              </option>
            ))}
          </select>
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={lang === 'en' ? 'Subject' : 'বিষয়'}
            className="w-full px-3 py-2 rounded-lg border border-[#CCE5D4]"
          />
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={lang === 'en' ? 'Describe your issue...' : 'বিস্তারিত লিখুন...'}
            className="w-full px-3 py-2 rounded-lg border border-[#CCE5D4]"
          />
          {smartSuggestions.length > 0 && (
            <div className="p-2.5 rounded bg-[#E6F4EA] text-[#137333] space-y-1">
              <p className="font-semibold text-[11px]">Suggested Help Articles:</p>
              {smartSuggestions.map((s) => (
                <p key={s.id} className="text-[11px]">
                  • {lang === 'bn' ? s.titleBn : s.titleEn}
                </p>
              ))}
            </div>
          )}
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#188038] hover:bg-[#137333] text-white font-semibold cursor-pointer"
          >
            {lang === 'en' ? 'Submit Ticket' : 'টিকিট পাঠান'}
          </button>
          {createdTicketNotice && (
            <div className="p-2.5 rounded bg-[#E6F4EA] border border-[#188038]/30 text-[#137333] text-[11px]">
              Created <strong>{createdTicketNotice.ticketNumber}</strong>.
              {createdTicketNotice.guestAccessToken && (
                <span> Guest Secure Token: <code className="font-mono">{createdTicketNotice.guestAccessToken}</code></span>
              )}
            </div>
          )}
        </form>

        {/* My Tickets & Secure Guest Lookup */}
        <div className="lg:col-span-7 bg-white border border-[#CCE5D4] rounded-lg p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#12261B] flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-[#188038]" />
              {lang === 'en' ? 'My Support Tickets' : 'আমার সাপোর্ট টিকিট'}
            </h2>
            {!currentUser && (
              <input
                value={guestTokenLookup}
                onChange={(e) => setGuestTokenLookup(e.target.value)}
                placeholder="Paste guest access token..."
                className="px-2.5 py-1 rounded border border-[#CCE5D4] w-56 text-[11px]"
              />
            )}
          </div>

          {myVisibleTickets.length === 0 ? (
            <p className="py-8 text-center text-[#4A6355]">
              {currentUser
                ? 'You have no support tickets yet.'
                : 'Sign in or enter your guest ticket access token to view conversations.'}
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {myVisibleTickets.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTicketId(t.id)}
                    className={`px-2.5 py-1 rounded border cursor-pointer ${
                      activeTicket?.id === t.id
                        ? 'bg-[#E6F4EA] border-[#188038] text-[#137333] font-semibold'
                        : 'border-[#CCE5D4]'
                    }`}
                  >
                    {t.ticketNumber} ({t.status})
                  </button>
                ))}
              </div>

              {activeTicket && (
                <div className="space-y-3 border-t border-[#CCE5D4] pt-3">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm">{activeTicket.subject}</p>
                    {activeTicket.status === 'resolved' && (
                      <button
                        type="button"
                        onClick={() => onReopenTicket(activeTicket.id)}
                        className="px-2.5 py-1 rounded border border-[#CCE5D4] text-[#188038] cursor-pointer"
                      >
                        Reopen Ticket
                      </button>
                    )}
                  </div>

                  {/* Strictly filters out internal staff notes */}
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {filterVisibleMessagesForCustomer(activeTicket.messages).map((m) => (
                      <div key={m.id} className="p-2.5 rounded border border-[#CCE5D4] bg-[#F3FAF5]">
                        <p className="text-[11px] font-semibold text-[#12261B]">{m.authorName}</p>
                        <p className="mt-0.5">{m.body}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder="Write a reply..."
                      className="flex-1 px-2.5 py-1.5 rounded border border-[#CCE5D4]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!replyBody.trim()) return;
                        onCustomerReply(activeTicket.id, replyBody.trim(), activeTicket.customerName);
                        setReplyBody('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#188038] text-white font-semibold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> Reply
                    </button>
                  </div>

                  {activeTicket.status === 'resolved' && (
                    <div className="p-3 rounded bg-[#F3FAF5] border border-[#CCE5D4] space-y-2">
                      <p className="font-semibold">Rate Support Resolution (1–5)</p>
                      <div className="flex flex-wrap gap-2 items-center">
                        <select
                          value={csatRating}
                          onChange={(e) => setCsatRating(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                          className="px-2 py-1 rounded border border-[#CCE5D4] bg-white"
                        >
                          {[5, 4, 3, 2, 1].map((r) => (
                            <option key={r} value={r}>{r} Stars</option>
                          ))}
                        </select>
                        <input
                          value={csatComment}
                          onChange={(e) => setCsatComment(e.target.value)}
                          placeholder="Optional comment..."
                          className="flex-1 px-2 py-1 rounded border border-[#CCE5D4]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onSubmitFeedback({
                              id: `csat-${Date.now()}`,
                              ticketId: activeTicket.id,
                              ticketNumber: activeTicket.ticketNumber,
                              rating: csatRating,
                              resolvedConfirmed: true,
                              category: activeTicket.categoryGroup,
                              comment: csatComment.trim(),
                              createdAt: new Date().toISOString(),
                            });
                            setCsatComment('');
                          }}
                          className="px-2.5 py-1 rounded bg-[#188038] text-white font-semibold cursor-pointer"
                        >
                          Submit Rating
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

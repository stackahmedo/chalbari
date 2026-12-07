import { FormEvent, useMemo, useState } from 'react';
import {
  Download,
  Lock,
  MessageSquare,
  PanelLeftClose,
  PanelRightClose,
  Plus,
  Search,
  Send,
  ShieldAlert,
} from 'lucide-react';
import {
  KnowledgeBaseArticle,
  Lang,
  LiveChatSession,
  OrderReceipt,
  RiceProduct,
  SupportChannel,
  SupportDepartment,
  SupportDepartmentId,
  SupportFeedbackEntry,
  SupportResponseTemplate,
  SupportSlaPolicy,
  SupportTicket,
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
  SupportWidgetConfig,
} from '../../types';
import {
  computeSupportAnalytics,
  isTicketOverdue,
  renderSupportTemplate,
  validateTicketStatusTransition,
} from '../../utils/supportEngine';
import { PaginationBar, StatusBadge } from './AdminUi';

export type SupportAdminView =
  | 'dashboard'
  | 'inbox'
  | 'live-chat'
  | 'templates'
  | 'kb'
  | 'feedback'
  | 'reports'
  | 'settings';

export type SupportQueueFilter =
  | 'all'
  | 'my'
  | 'unassigned'
  | 'complaints'
  | 'delivery'
  | 'quality'
  | 'refunds';

interface SupportCenterModuleProps {
  lang: Lang;
  initialView?: SupportAdminView;
  initialFilter?: SupportQueueFilter;
  currentStaffUsername: string;
  tickets: SupportTicket[];
  orders: OrderReceipt[];
  products: RiceProduct[];
  departments: SupportDepartment[];
  categories: SupportTicketCategory[];
  slaPolicies: SupportSlaPolicy[];
  templates: SupportResponseTemplate[];
  kbArticles: KnowledgeBaseArticle[];
  feedbackList: SupportFeedbackEntry[];
  liveChats: LiveChatSession[];
  widgetConfig: SupportWidgetConfig;
  onCreateManualTicket: (params: {
    subject: string;
    description: string;
    customerName: string;
    customerPhone: string;
    channel: SupportChannel;
    categoryId: string;
    relatedOrderId?: string;
    priority?: SupportTicketPriority;
  }) => SupportTicket;
  onReplyToTicket: (ticketId: string, body: string, isInternalNote: boolean) => void;
  onUpdateTicketStatus: (ticketId: string, nextStatus: SupportTicketStatus, note?: string) => { ok: boolean; error?: string };
  onUpdateTicketPriority: (ticketId: string, priority: SupportTicketPriority) => void;
  onAssignTicket: (ticketId: string, departmentId: SupportDepartmentId, agent?: string) => void;
  onQuarantineQualityBatch: (ticketId: string) => void;
  onSaveTemplate: (tpl: SupportResponseTemplate) => void;
  onSaveKbArticle: (article: KnowledgeBaseArticle) => void;
  onSaveWidgetConfig: (cfg: SupportWidgetConfig) => void;
  onReplyLiveChat: (chatId: string, text: string) => void;
  onConvertChatToTicket: (chatId: string) => void;
}

export function SupportCenterModule({
  lang,
  initialView = 'inbox',
  initialFilter = 'all',
  currentStaffUsername,
  tickets,
  orders,
  departments,
  categories,
  slaPolicies,
  templates,
  kbArticles,
  feedbackList,
  liveChats,
  widgetConfig,
  onCreateManualTicket,
  onReplyToTicket,
  onUpdateTicketStatus,
  onUpdateTicketPriority,
  onAssignTicket,
  onQuarantineQualityBatch,
  onSaveTemplate,
  onSaveKbArticle,
  onSaveWidgetConfig,
  onReplyLiveChat,
  onConvertChatToTicket,
}: SupportCenterModuleProps) {
  const [view, setView] = useState<SupportAdminView>(initialView);
  const [queueFilter, setQueueFilter] = useState<SupportQueueFilter>(initialFilter);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(tickets[0]?.id ?? null);

  // Reply composer
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  // Manual ticket modal/form
  const [showNewForm, setShowNewForm] = useState(false);
  const [newSubj, setNewSubj] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newChannel, setNewChannel] = useState<SupportChannel>('telephone');
  const [newCatId, setNewCatId] = useState(categories[0]?.id ?? 'cat-ord-status');
  const [newOrderId, setNewOrderId] = useState('');

  // KB editor state
  const [kbTitleEn, setKbTitleEn] = useState('');
  const [kbTitleBn, setKbTitleBn] = useState('');
  const [kbBodyEn, setKbBodyEn] = useState('');
  const [kbBodyBn, setKbBodyBn] = useState('');

  // Live chat reply state
  const [chatReply, setChatReply] = useState('');
  const [activeChatId, setActiveChatId] = useState<string | null>(liveChats[0]?.id ?? null);

  const analytics = useMemo(
    () => computeSupportAnalytics(tickets, feedbackList),
    [feedbackList, tickets]
  );

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (queueFilter === 'my' && t.assignedAgent !== currentStaffUsername) return false;
      if (queueFilter === 'unassigned' && t.assignedAgent) return false;
      if (queueFilter === 'complaints' && t.priority !== 'high' && t.priority !== 'urgent' && t.priority !== 'critical') return false;
      if (queueFilter === 'delivery' && t.categoryGroup !== 'delivery') return false;
      if (queueFilter === 'quality' && t.categoryGroup !== 'product_quality') return false;
      if (queueFilter === 'refunds' && t.categoryGroup !== 'payments' && !t.refundRequested) return false;
      if (!q) return true;
      return (
        t.ticketNumber.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.customerPhone.includes(q) ||
        (t.relatedOrderId ?? '').toLowerCase().includes(q)
      );
    });
  }, [currentStaffUsername, queueFilter, search, tickets]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / pageSize));
  const paginatedTickets = filteredTickets.slice((page - 1) * pageSize, page * pageSize);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) ?? filteredTickets[0] ?? null,
    [filteredTickets, selectedTicketId, tickets]
  );

  const relatedOrder = useMemo(
    () =>
      selectedTicket?.relatedOrderId
        ? orders.find((o) => o.id === selectedTicket.relatedOrderId)
        : undefined,
    [orders, selectedTicket]
  );

  const handleSendReply = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    onReplyToTicket(selectedTicket.id, replyText.trim(), isInternalNote);
    setReplyText('');
  };

  const handleCreateManual = (e: FormEvent) => {
    e.preventDefault();
    if (!newSubj.trim() || !newCustName.trim()) return;
    const created = onCreateManualTicket({
      subject: newSubj.trim(),
      description: newDesc.trim() || newSubj.trim(),
      customerName: newCustName.trim(),
      customerPhone: newCustPhone.trim() || '01302-059685',
      channel: newChannel,
      categoryId: newCatId,
      relatedOrderId: newOrderId.trim() || undefined,
    });
    setSelectedTicketId(created.id);
    setShowNewForm(false);
    setNewSubj('');
    setNewDesc('');
    setNewCustName('');
    setNewCustPhone('');
    setNewOrderId('');
  };

  const exportCsv = () => {
    const header = ['Ticket', 'Subject', 'Customer', 'Channel', 'Category', 'Priority', 'Status', 'Department', 'Agent', 'Created'];
    const rows = filteredTickets.map((t) => [
      t.ticketNumber,
      t.subject,
      t.customerName,
      t.channel,
      t.categoryId,
      t.priority,
      t.status,
      t.departmentId,
      t.assignedAgent ?? 'Unassigned',
      t.createdAt,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chalbari-support-tickets-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {(
            [
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'inbox', label: 'Unified Inbox' },
              { id: 'live-chat', label: 'Live Chat' },
              { id: 'templates', label: 'Response Templates' },
              { id: 'kb', label: 'Knowledge Base' },
              { id: 'feedback', label: 'CSAT Feedback' },
              { id: 'reports', label: 'Support Reports' },
              { id: 'settings', label: 'Departments & SLA' },
            ] as { id: SupportAdminView; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setView(t.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                view === t.id
                  ? 'bg-[#E6F4EA] text-[#137333] font-semibold'
                  : 'text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNewForm((s) => !s)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#188038] hover:bg-[#137333] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Manual Ticket
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] text-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>

      {/* New Manual Ticket Drawer Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateManual}
          className="bg-[var(--adm-surface)] border border-[#188038]/40 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
        >
          <input
            required
            value={newSubj}
            onChange={(e) => setNewSubj(e.target.value)}
            placeholder="Ticket Subject"
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] sm:col-span-2"
          />
          <select
            value={newChannel}
            onChange={(e) => setNewChannel(e.target.value as SupportChannel)}
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
          >
            <option value="telephone">Telephone Inquiry</option>
            <option value="manual_ticket">Manual Ticket</option>
            <option value="website_form">Website Contact Form</option>
            <option value="email">Email</option>
          </select>
          <input
            required
            value={newCustName}
            onChange={(e) => setNewCustName(e.target.value)}
            placeholder="Customer Name"
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
          />
          <input
            value={newCustPhone}
            onChange={(e) => setNewCustPhone(e.target.value)}
            placeholder="Phone (e.g. 017...)"
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
          />
          <input
            value={newOrderId}
            onChange={(e) => setNewOrderId(e.target.value)}
            placeholder="Related Order # (optional)"
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
          />
          <select
            value={newCatId}
            onChange={(e) => setNewCatId(e.target.value)}
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.group}: {c.nameEn}
              </option>
            ))}
          </select>
          <input
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Issue details..."
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] sm:col-span-2"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded bg-[#188038] text-white font-semibold cursor-pointer justify-self-start"
          >
            Create Ticket
          </button>
        </form>
      )}

      {/* DASHBOARD */}
      {view === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: 'Open Tickets', value: analytics.openCount },
              { label: 'New Today', value: analytics.newTodayCount },
              { label: 'Unassigned', value: analytics.unassignedCount },
              { label: 'Overdue SLA', value: analytics.overdueCount },
              { label: 'Avg 1st Response', value: `${analytics.avgFirstResponseMin}m` },
              { label: 'Resolved', value: analytics.resolvedCount },
              { label: 'Reopened', value: analytics.reopenedCount },
              { label: 'Avg Resolution', value: `${analytics.avgResolutionMin}m` },
              { label: 'CSAT Score', value: `${analytics.csatPct}% (${analytics.feedbackCount})` },
              { label: 'Total Tickets', value: analytics.totalTickets },
            ].map((k) => (
              <div key={k.label} className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3">
                <p className="text-[11px] text-[var(--adm-text-muted)]">{k.label}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{k.value}</p>
              </div>
            ))}
          </div>
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 text-xs">
            <h3 className="font-semibold mb-1">Channel Readiness Status</h3>
            <p className="text-[var(--adm-text-muted)]">
              Active now: Website Contact Form, Customer Support Portal, First-Party Live Chat, Telephone & Manual Tickets. External WhatsApp Business, Facebook Messenger, and Instagram adapters remain safely disabled until provider verification.
            </p>
          </div>
        </div>
      )}

      {/* UNIFIED 3-PANEL INBOX */}
      {view === 'inbox' && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'my', label: 'My Tickets' },
                  { id: 'unassigned', label: 'Unassigned' },
                  { id: 'complaints', label: 'High/Critical' },
                  { id: 'delivery', label: 'Delivery Issues' },
                  { id: 'quality', label: 'Quality Issues' },
                  { id: 'refunds', label: 'Returns/Refunds' },
                ] as { id: SupportQueueFilter; label: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setQueueFilter(f.id);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 rounded border cursor-pointer ${
                    queueFilter === f.id
                      ? 'bg-[#E6F4EA] border-[#188038] text-[#137333] font-semibold'
                      : 'border-[var(--adm-border)] text-[var(--adm-text-muted)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setShowLeftPanel((v) => !v)} className="px-2 py-1 border rounded cursor-pointer" title="Toggle Left Panel">
                <PanelLeftClose className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => setShowRightPanel((v) => !v)} className="px-2 py-1 border rounded cursor-pointer" title="Toggle Right Panel">
                <PanelRightClose className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
            {/* LEFT PANEL: Ticket List */}
            {showLeftPanel && (
              <div className="lg:col-span-3 bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-hidden">
                <div className="p-2 border-b border-[var(--adm-border)]">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[var(--adm-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Search CB-T#, name, order..."
                      className="w-full pl-8 pr-2 py-1 text-xs rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                    />
                  </div>
                </div>
                <div className="divide-y divide-[var(--adm-border)] max-h-[520px] overflow-y-auto text-xs">
                  {paginatedTickets.length === 0 ? (
                    <p className="p-6 text-center text-[var(--adm-text-muted)]">No tickets in this queue.</p>
                  ) : (
                    paginatedTickets.map((t) => {
                      const ov = isTicketOverdue(t);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTicketId(t.id)}
                          className={`w-full text-left p-2.5 cursor-pointer transition-colors ${
                            selectedTicket?.id === t.id ? 'bg-[#E6F4EA]/60' : 'hover:bg-[var(--adm-surface-alt)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono font-semibold text-[#188038] text-[11px]">{t.ticketNumber}</span>
                            <StatusBadge tone={ov.responseOverdue || t.priority === 'critical' ? 'red' : 'neutral'}>
                              {t.priority}
                            </StatusBadge>
                          </div>
                          <p className="font-medium truncate mt-0.5">{t.subject}</p>
                          <p className="text-[11px] text-[var(--adm-text-muted)] truncate">
                            {t.customerName} · {t.status}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
                <PaginationBar lang={lang} page={page} totalPages={totalPages} totalItems={filteredTickets.length} onPageChange={setPage} />
              </div>
            )}

            {/* CENTER PANEL: Conversation & Reply Composer */}
            <div className={`${showLeftPanel && showRightPanel ? 'lg:col-span-6' : showLeftPanel || showRightPanel ? 'lg:col-span-9' : 'lg:col-span-12'} bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 text-xs`}>
              {!selectedTicket ? (
                <p className="py-12 text-center text-[var(--adm-text-muted)]">Select a ticket to inspect conversation.</p>
              ) : (
                <>
                  <div className="border-b border-[var(--adm-border)] pb-3 flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-[#188038]">{selectedTicket.ticketNumber}</span>
                        <StatusBadge tone="green">{selectedTicket.status}</StatusBadge>
                        <StatusBadge tone="neutral">{selectedTicket.channel}</StatusBadge>
                      </div>
                      <h3 className="text-sm font-semibold mt-1">{selectedTicket.subject}</h3>
                    </div>
                    {selectedTicket.categoryGroup === 'product_quality' && !selectedTicket.qualityDetails?.quarantined && (
                      <button
                        type="button"
                        onClick={() => onQuarantineQualityBatch(selectedTicket.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-red-200 text-[#D93025] cursor-pointer"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" /> Quarantine Batch Flag
                      </button>
                    )}
                  </div>

                  {statusError && (
                    <p className="p-2 rounded bg-red-50 text-[#D93025] border border-red-200">{statusError}</p>
                  )}

                  {/* Messages */}
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {selectedTicket.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-2.5 rounded-lg border ${
                          m.isInternalNote
                            ? 'bg-amber-50 border-amber-200'
                            : m.authorType === 'staff'
                            ? 'bg-[#E6F4EA]/50 border-[#CCE5D4]'
                            : 'bg-[var(--adm-surface-alt)] border-[var(--adm-border)]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] text-[var(--adm-text-muted)] mb-1">
                          <span className="font-semibold text-[var(--adm-text)] flex items-center gap-1">
                            {m.isInternalNote && <Lock className="w-3 h-3 text-amber-700" />}
                            {m.authorName} {m.isInternalNote ? '(Private Internal Note — Hidden from Customer)' : `(${m.authorType})`}
                          </span>
                          <span>{new Date(m.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="whitespace-pre-wrap">{m.body}</p>
                      </div>
                    ))}
                  </div>

                  {/* Composer */}
                  <form onSubmit={handleSendReply} className="pt-2 border-t border-[var(--adm-border)] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        onChange={(e) => {
                          const tpl = templates.find((t) => t.id === e.target.value);
                          if (!tpl) return;
                          const rendered = renderSupportTemplate(lang === 'bn' ? tpl.bodyBn : tpl.bodyEn, {
                            'customer.first_name': selectedTicket.customerName.split(' ')[0],
                            'ticket.reference': selectedTicket.ticketNumber,
                            'order.number': selectedTicket.relatedOrderId ?? 'N/A',
                            'order.status': relatedOrder?.status ?? 'processing',
                            'delivery.status': relatedOrder?.status ?? 'scheduled',
                            'support.phone': '01302-059685',
                          });
                          setReplyText(rendered);
                        }}
                        className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] text-[11px]"
                      >
                        <option value="">Insert Saved Response Template...</option>
                        {templates.map((tpl) => (
                          <option key={tpl.id} value={tpl.id}>
                            {tpl.name}
                          </option>
                        ))}
                      </select>
                      <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-medium">
                        <input
                          type="checkbox"
                          checked={isInternalNote}
                          onChange={(e) => setIsInternalNote(e.target.checked)}
                        />
                        Internal Note (Private)
                      </label>
                    </div>
                    <textarea
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={isInternalNote ? 'Write private internal staff note...' : 'Write reply to customer...'}
                      className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#188038] text-white font-semibold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {isInternalNote ? 'Save Internal Note' : 'Send Customer Reply'}
                    </button>
                  </form>
                </>
              )}
            </div>

            {/* RIGHT PANEL: Metadata, Order, SLA & Assignment */}
            {showRightPanel && selectedTicket && (
              <div className="lg:col-span-3 bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 space-y-3 text-xs">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-[var(--adm-text-muted)]">Customer & Order</p>
                  <p className="font-semibold mt-1">{selectedTicket.customerName}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">{selectedTicket.customerPhone}</p>
                  {relatedOrder && (
                    <p className="mt-1 text-[11px] p-2 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)]">
                      Order #{relatedOrder.id} · ৳{relatedOrder.totalBdt} · {relatedOrder.status} ({relatedOrder.paymentStatus})
                    </p>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-[var(--adm-border)]">
                  <div>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Status</label>
                    <select
                      value={selectedTicket.status}
                      onChange={(e) => {
                        setStatusError(null);
                        const next = e.target.value as SupportTicketStatus;
                        const chk = validateTicketStatusTransition(selectedTicket.status, next);
                        if (!chk.valid) {
                          setStatusError(chk.reason ?? 'Invalid transition');
                          return;
                        }
                        const res = onUpdateTicketStatus(selectedTicket.id, next);
                        if (!res.ok) setStatusError(res.error ?? 'Failed');
                      }}
                      className="w-full px-2 py-1 rounded border border-[var(--adm-border)]"
                    >
                      {(['new', 'open', 'in_progress', 'awaiting_customer', 'awaiting_internal', 'awaiting_delivery', 'awaiting_finance', 'escalated', 'resolved', 'closed', 'reopened', 'cancelled'] as SupportTicketStatus[]).map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Priority</label>
                    <select
                      value={selectedTicket.priority}
                      onChange={(e) => onUpdateTicketPriority(selectedTicket.id, e.target.value as SupportTicketPriority)}
                      className="w-full px-2 py-1 rounded border border-[var(--adm-border)]"
                    >
                      {(['low', 'normal', 'high', 'urgent', 'critical'] as SupportTicketPriority[]).map((pr) => (
                        <option key={pr} value={pr}>{pr}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Department & Agent</label>
                    <select
                      value={selectedTicket.departmentId}
                      onChange={(e) => onAssignTicket(selectedTicket.id, e.target.value as SupportDepartmentId, currentStaffUsername)}
                      className="w-full px-2 py-1 rounded border border-[var(--adm-border)]"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="text-[11px] text-[var(--adm-text-muted)]">
                    First Response Due: {new Date(selectedTicket.firstResponseDueAt).toLocaleString()}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* LIVE CHAT */}
      {view === 'live-chat' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 text-xs">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-[#188038]" />
            First-Party Live Chat Queue ({liveChats.length})
          </h3>
          {liveChats.length === 0 ? (
            <p className="text-[var(--adm-text-muted)] py-6 text-center">No active live chat sessions.</p>
          ) : (
            <div className="space-y-3">
              {liveChats.map((ch) => (
                <div key={ch.id} className="p-3 rounded border border-[var(--adm-border)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{ch.visitorName} ({ch.status})</span>
                    {ch.status !== 'converted_to_ticket' && (
                      <button
                        type="button"
                        onClick={() => onConvertChatToTicket(ch.id)}
                        className="px-2 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                      >
                        Convert to Ticket
                      </button>
                    )}
                  </div>
                  <div className="space-y-1">
                    {ch.messages.map((m) => (
                      <p key={m.id} className="text-[11px]">
                        <strong>{m.author}:</strong> {m.text}
                      </p>
                    ))}
                  </div>
                  {activeChatId === ch.id || true ? (
                    <div className="flex gap-2">
                      <input
                        value={chatReply}
                        onChange={(e) => {
                          setActiveChatId(ch.id);
                          setChatReply(e.target.value);
                        }}
                        placeholder="Reply to visitor..."
                        className="flex-1 px-2 py-1 rounded border border-[var(--adm-border)]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!chatReply.trim()) return;
                          onReplyLiveChat(ch.id, chatReply.trim());
                          setChatReply('');
                        }}
                        className="px-3 py-1 rounded bg-[#188038] text-white font-semibold cursor-pointer"
                      >
                        Send
                      </button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* KNOWLEDGE BASE */}
      {view === 'kb' && (
        <div className="space-y-4 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!kbTitleEn.trim()) return;
              onSaveKbArticle({
                id: `kb-${Date.now().toString(36)}`,
                slug: kbTitleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                category: 'faq',
                titleEn: kbTitleEn.trim(),
                titleBn: kbTitleBn.trim() || kbTitleEn.trim(),
                bodyEn: kbBodyEn.trim(),
                bodyBn: kbBodyBn.trim() || kbBodyEn.trim(),
                status: 'published',
                helpfulCount: 0,
                notHelpfulCount: 0,
                seoDescriptionEn: kbTitleEn.trim(),
                seoDescriptionBn: kbTitleBn.trim() || kbTitleEn.trim(),
                version: 1,
                updatedAt: new Date().toISOString(),
              });
              setKbTitleEn('');
              setKbTitleBn('');
              setKbBodyEn('');
              setKbBodyBn('');
            }}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-2"
          >
            <h3 className="sm:col-span-2 text-sm font-semibold">Publish Knowledge Base Article (EN / বাংলা)</h3>
            <input required value={kbTitleEn} onChange={(e) => setKbTitleEn(e.target.value)} placeholder="Title (EN)" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <input value={kbTitleBn} onChange={(e) => setKbTitleBn(e.target.value)} placeholder="Title (বাংলা)" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <textarea rows={2} value={kbBodyEn} onChange={(e) => setKbBodyEn(e.target.value)} placeholder="Content (EN)" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <textarea rows={2} value={kbBodyBn} onChange={(e) => setKbBodyBn(e.target.value)} placeholder="Content (বাংলা)" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <button type="submit" className="px-3 py-1.5 rounded bg-[#188038] text-white font-semibold cursor-pointer justify-self-start">
              Publish KB Article
            </button>
          </form>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
            {kbArticles.map((a) => (
              <div key={a.id} className="p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{a.titleEn} · {a.titleBn}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    Category: {a.category} · Helpful: {a.helpfulCount} · Version: v{a.version}
                  </p>
                </div>
                <StatusBadge tone={a.status === 'published' ? 'green' : 'amber'}>{a.status}</StatusBadge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TEMPLATES / FEEDBACK / REPORTS / SETTINGS */}
      {view === 'templates' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)] text-xs">
          {templates.map((t) => (
            <div key={t.id} className="p-3 flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold">{t.name}</p>
                <p className="text-[11px] text-[var(--adm-text-muted)]">EN: {t.bodyEn}</p>
                <p className="text-[11px] text-[var(--adm-text-muted)]">BN: {t.bodyBn}</p>
              </div>
              <button
                type="button"
                onClick={() => onSaveTemplate({ ...t, active: !t.active })}
                className="px-2.5 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
              >
                {t.active ? 'Active' : 'Paused'}
              </button>
            </div>
          ))}
        </div>
      )}

      {view === 'feedback' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2 text-xs">
          <h3 className="text-sm font-semibold">Post-Resolution CSAT Feedback ({feedbackList.length})</h3>
          {feedbackList.length === 0 ? (
            <p className="text-[var(--adm-text-muted)] py-6 text-center">No customer satisfaction ratings recorded yet.</p>
          ) : (
            feedbackList.map((f) => (
              <div key={f.id} className="p-2.5 rounded border border-[var(--adm-border)] flex items-center justify-between">
                <div>
                  <p className="font-semibold">{f.ticketNumber} · {f.rating}/5 Stars</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">{f.comment || 'No comment'}</p>
                </div>
                <StatusBadge tone={f.resolvedConfirmed ? 'green' : 'amber'}>
                  {f.resolvedConfirmed ? 'Confirmed Resolved' : 'Needs Follow-up'}
                </StatusBadge>
              </div>
            ))
          )}
        </div>
      )}

      {(view === 'reports' || view === 'settings') && (
        <div className="space-y-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Service Level Targets (Asia/Dhaka Business Hours)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {slaPolicies.map((p) => (
                <div key={p.priority} className="p-2.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]">
                  <p className="font-semibold uppercase">{p.priority}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">1st Resp: {p.firstResponseMinutes}m</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">Resolve: {Math.round(p.resolutionMinutes / 60)}h</p>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Website Support Widget Configuration</h3>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={widgetConfig.enabled}
                onChange={(e) => onSaveWidgetConfig({ ...widgetConfig, enabled: e.target.checked })}
              />
              Show Lightweight Storefront Support Widget (does not obstruct cart/checkout)
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

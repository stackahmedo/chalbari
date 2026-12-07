import {
  KnowledgeBaseArticle,
  Lang,
  SupportAttachment,
  SupportDepartment,
  SupportFeedbackEntry,
  SupportMessage,
  SupportSlaPolicy,
  SupportTicket,
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
} from '../types';
import { ALLOWED_TEMPLATE_VARIABLES, redactSensitiveText } from './eventRegistry';

export function generateTicketNumber(existingCount: number): string {
  const num = existingCount + 101;
  return `CB-T${String(num).padStart(6, '0')}`;
}

export function generateGuestAccessToken(): string {
  const arr = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

const VALID_TRANSITIONS: Record<SupportTicketStatus, SupportTicketStatus[]> = {
  new: ['open', 'in_progress', 'awaiting_customer', 'awaiting_internal', 'awaiting_delivery', 'awaiting_finance', 'escalated', 'resolved', 'cancelled'],
  open: ['in_progress', 'awaiting_customer', 'awaiting_internal', 'awaiting_delivery', 'awaiting_finance', 'escalated', 'resolved', 'cancelled'],
  in_progress: ['awaiting_customer', 'awaiting_internal', 'awaiting_delivery', 'awaiting_finance', 'escalated', 'resolved', 'cancelled'],
  awaiting_customer: ['open', 'in_progress', 'resolved', 'closed', 'cancelled'],
  awaiting_internal: ['open', 'in_progress', 'escalated', 'resolved'],
  awaiting_delivery: ['open', 'in_progress', 'escalated', 'resolved'],
  awaiting_finance: ['open', 'in_progress', 'escalated', 'resolved'],
  escalated: ['in_progress', 'resolved', 'closed'],
  resolved: ['closed', 'reopened'],
  closed: ['reopened'],
  reopened: ['open', 'in_progress', 'escalated', 'resolved'],
  cancelled: [],
};

export function validateTicketStatusTransition(
  fromStatus: SupportTicketStatus,
  toStatus: SupportTicketStatus
): { valid: boolean; reason?: string } {
  if (fromStatus === toStatus) return { valid: true };
  const allowed = VALID_TRANSITIONS[fromStatus] ?? [];
  if (!allowed.includes(toStatus)) {
    return {
      valid: false,
      reason: `Invalid ticket status transition: ${fromStatus} -> ${toStatus}`,
    };
  }
  return { valid: true };
}

export function determineAutoPriority(params: {
  category?: SupportTicketCategory;
  subject: string;
  description: string;
}): SupportTicketPriority {
  const text = `${params.subject} ${params.description}`.toLowerCase();
  if (
    /contaminat|poison|foreign material|insect|compromise|hacked|unauthorized login/.test(text) ||
    params.category?.id === 'cat-qual-foreign' ||
    params.category?.id === 'cat-qual-contamination'
  ) {
    return 'critical';
  }
  if (/duplicate payment|delayed delivery|missing package|damaged/.test(text)) {
    return 'high';
  }
  return params.category?.defaultPriority ?? 'normal';
}

export function computeSlaDeadlinesDhaka(params: {
  createdAtIso: string;
  priority: SupportTicketPriority;
  policies: SupportSlaPolicy[];
}): { firstResponseDueAt: string; resolutionDueAt: string } {
  const policy =
    params.policies.find((p) => p.priority === params.priority) ?? {
      priority: params.priority,
      firstResponseMinutes: 240,
      resolutionMinutes: 1440,
      pauseWhenAwaitingCustomer: true,
    };
  const createdMs = new Date(params.createdAtIso).getTime();
  return {
    firstResponseDueAt: new Date(createdMs + policy.firstResponseMinutes * 60000).toISOString(),
    resolutionDueAt: new Date(createdMs + policy.resolutionMinutes * 60000).toISOString(),
  };
}

export function isTicketOverdue(
  ticket: SupportTicket,
  now = new Date()
): { responseOverdue: boolean; resolutionOverdue: boolean } {
  if (
    ticket.status === 'resolved' ||
    ticket.status === 'closed' ||
    ticket.status === 'cancelled' ||
    ticket.status === 'awaiting_customer'
  ) {
    return { responseOverdue: false, resolutionOverdue: false };
  }
  const nowMs = now.getTime();
  return {
    responseOverdue: !ticket.firstResponseAt && nowMs > new Date(ticket.firstResponseDueAt).getTime(),
    resolutionOverdue: nowMs > new Date(ticket.resolutionDueAt).getTime(),
  };
}

export function assignTicketSmart(params: {
  department: SupportDepartment;
  existingTickets: SupportTicket[];
  mode: 'round_robin' | 'workload';
}): string | undefined {
  const staff = params.department.assignedStaff;
  if (!staff.length) return undefined;

  if (params.mode === 'workload') {
    const counts = new Map<string, number>();
    for (const s of staff) counts.set(s, 0);
    for (const t of params.existingTickets) {
      if (
        t.assignedAgent &&
        counts.has(t.assignedAgent) &&
        t.status !== 'resolved' &&
        t.status !== 'closed' &&
        t.status !== 'cancelled'
      ) {
        counts.set(t.assignedAgent, (counts.get(t.assignedAgent) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => a[1] - b[1])[0]?.[0];
  }

  const deptTickets = params.existingTickets.filter((t) => t.departmentId === params.department.id);
  return staff[deptTickets.length % staff.length];
}

const ALLOWED_ATTACHMENT_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];
const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;

export function validateSupportAttachment(file: {
  filename: string;
  mimeType: string;
  sizeBytes: number;
}): { valid: boolean; safeFilename?: string; reason?: string } {
  if (!ALLOWED_ATTACHMENT_MIMES.includes(file.mimeType.toLowerCase())) {
    return {
      valid: false,
      reason: 'Unsupported file type. Allowed: JPG, PNG, WebP, PDF.',
    };
  }
  if (file.sizeBytes <= 0 || file.sizeBytes > MAX_ATTACHMENT_BYTES) {
    return {
      valid: false,
      reason: 'File size must be between 1 byte and 5 MB.',
    };
  }
  const safeFilename = file.filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'attachment';
  return { valid: true, safeFilename };
}

export function createSafeAttachmentRecord(params: {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
}): { ok: boolean; attachment?: SupportAttachment; error?: string } {
  const check = validateSupportAttachment(params);
  if (!check.valid || !check.safeFilename) {
    return { ok: false, error: check.reason };
  }
  return {
    ok: true,
    attachment: {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      filename: check.safeFilename,
      mimeType: params.mimeType,
      sizeBytes: params.sizeBytes,
      privateStorageKey: `private/support/${Date.now()}_${check.safeFilename}`,
      uploadedBy: params.uploadedBy,
      uploadedAt: new Date().toISOString(),
    },
  };
}

export function filterVisibleMessagesForCustomer(messages: SupportMessage[]): SupportMessage[] {
  return messages.filter((m) => !m.isInternalNote);
}

export function canCustomerAccessTicket(params: {
  ticket: SupportTicket;
  customerId?: string;
  customerPhone?: string;
  guestToken?: string;
  now?: Date;
}): boolean {
  const { ticket, customerId, customerPhone, guestToken, now = new Date() } = params;
  if (customerId && ticket.customerId && ticket.customerId === customerId) return true;
  if (
    customerPhone &&
    ticket.customerPhone &&
    ticket.customerPhone.replace(/\D/g, '') === customerPhone.replace(/\D/g, '')
  ) {
    return true;
  }
  if (
    ticket.isGuest &&
    guestToken &&
    ticket.guestAccessToken &&
    ticket.guestAccessToken === guestToken
  ) {
    if (ticket.guestTokenExpiresAt && now.getTime() > new Date(ticket.guestTokenExpiresAt).getTime()) {
      return false;
    }
    return true;
  }
  return false;
}

export function renderSupportTemplate(
  templateBody: string,
  vars: Record<string, string | number | undefined>
): string {
  return templateBody.replace(/\{\{([\w.]+)\}\}/g, (_, key: string) => {
    if (!ALLOWED_TEMPLATE_VARIABLES.includes(key)) {
      return `[DISALLOWED:${key}]`;
    }
    const raw = vars[key];
    return raw !== undefined ? redactSensitiveText(String(raw).replace(/[<>]/g, '')) : '';
  });
}

export function suggestKnowledgeArticles(
  query: string,
  articles: KnowledgeBaseArticle[],
  lang: Lang
): KnowledgeBaseArticle[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return articles
    .filter((a) => a.status === 'published')
    .filter((a) => {
      const hay = `${a.titleEn} ${a.titleBn} ${a.bodyEn} ${a.bodyBn} ${a.category}`.toLowerCase();
      return q.split(/\s+/).some((tok) => tok.length >= 3 && hay.includes(tok));
    })
    .slice(0, 3);
}

export function computeSupportAnalytics(
  tickets: SupportTicket[],
  feedback: SupportFeedbackEntry[],
  now = new Date()
) {
  const todayPrefix = now.toISOString().slice(0, 10);
  const openTickets = tickets.filter(
    (t) => t.status !== 'resolved' && t.status !== 'closed' && t.status !== 'cancelled'
  );
  const newToday = tickets.filter((t) => t.createdAt.startsWith(todayPrefix));
  const unassigned = openTickets.filter((t) => !t.assignedAgent);
  const overdue = openTickets.filter((t) => {
    const ov = isTicketOverdue(t, now);
    return ov.responseOverdue || ov.resolutionOverdue;
  });
  const resolved = tickets.filter((t) => t.status === 'resolved' || t.status === 'closed');
  const reopened = tickets.filter((t) => t.status === 'reopened');

  const withFirstResp = tickets.filter((t) => t.firstResponseAt);
  const avgFirstResponseMin =
    withFirstResp.length > 0
      ? Math.round(
          withFirstResp.reduce(
            (s, t) =>
              s + (new Date(t.firstResponseAt!).getTime() - new Date(t.createdAt).getTime()) / 60000,
            0
          ) / withFirstResp.length
        )
      : 0;

  const withRes = tickets.filter((t) => t.resolvedAt);
  const avgResolutionMin =
    withRes.length > 0
      ? Math.round(
          withRes.reduce(
            (s, t) =>
              s + (new Date(t.resolvedAt!).getTime() - new Date(t.createdAt).getTime()) / 60000,
            0
          ) / withRes.length
        )
      : 0;

  const positiveFeedback = feedback.filter((f) => f.rating >= 4).length;
  const csatPct =
    feedback.length > 0 ? Math.round((positiveFeedback / feedback.length) * 1000) / 10 : 0;

  return {
    totalTickets: tickets.length,
    openCount: openTickets.length,
    newTodayCount: newToday.length,
    unassignedCount: unassigned.length,
    overdueCount: overdue.length,
    resolvedCount: resolved.length,
    reopenedCount: reopened.length,
    avgFirstResponseMin,
    avgResolutionMin,
    csatPct,
    feedbackCount: feedback.length,
  };
}

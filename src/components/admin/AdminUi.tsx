import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { Lang } from '../../types';

export type DatePreset = 'all' | 'today' | 'yesterday' | '7d' | '30d' | 'month' | 'custom';

export function getDhakaDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

export function matchesDatePreset(
  isoDate: string,
  preset: DatePreset,
  customStart?: string,
  customEnd?: string
): boolean {
  if (preset === 'all') return true;
  const key = getDhakaDateKey(isoDate);
  if (!key) return false;

  const now = new Date();
  const todayKey = getDhakaDateKey(now);

  if (preset === 'today') return key === todayKey;

  if (preset === 'yesterday') {
    const y = new Date(now.getTime() - 86400000);
    return key === getDhakaDateKey(y);
  }

  if (preset === '7d') {
    const start = getDhakaDateKey(new Date(now.getTime() - 6 * 86400000));
    return key >= start && key <= todayKey;
  }

  if (preset === '30d') {
    const start = getDhakaDateKey(new Date(now.getTime() - 29 * 86400000));
    return key >= start && key <= todayKey;
  }

  if (preset === 'month') {
    return key.slice(0, 7) === todayKey.slice(0, 7);
  }

  if (preset === 'custom') {
    if (customStart && key < customStart) return false;
    if (customEnd && key > customEnd) return false;
    return true;
  }

  return true;
}

export function StatusBadge({
  tone,
  children,
}: {
  tone: 'green' | 'amber' | 'red' | 'blue' | 'neutral';
  children: string;
}) {
  const styles: Record<typeof tone, string> = {
    green: 'bg-[#E6F4EA] text-[#188038] border-[#188038]/25',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-red-50 text-[#D93025] border-red-200',
    blue: 'bg-blue-50 text-[#1A73E8] border-blue-200',
    neutral: 'bg-[var(--adm-surface-alt)] text-[var(--adm-text-muted)] border-[var(--adm-border)]',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border whitespace-nowrap ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

export function PaginationBar({
  page,
  totalPages,
  totalItems,
  onPageChange,
  lang,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (p: number) => void;
  lang: Lang;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-t border-[var(--adm-border)] text-xs text-[var(--adm-text-muted)]">
      <span className="tabular-nums">
        {lang === 'en'
          ? `Page ${page} of ${totalPages} (${totalItems} items)`
          : `পৃষ্ঠা ${page} / ${totalPages} (${totalItems}টি)`}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="p-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] disabled:opacity-40 cursor-pointer"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="p-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] disabled:opacity-40 cursor-pointer"
          aria-label="Next page"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="py-12 px-4 text-center space-y-2.5">
      <div className="w-10 h-10 rounded-lg bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] mx-auto flex items-center justify-center text-[var(--adm-text-muted)]">
        <Inbox className="w-5 h-5" />
      </div>
      <p className="text-sm font-semibold text-[var(--adm-text)]">{title}</p>
      <p className="text-xs text-[var(--adm-text-muted)] max-w-sm mx-auto">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-1 px-3.5 py-1.5 rounded-lg bg-[var(--adm-primary)] text-white text-xs font-medium cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

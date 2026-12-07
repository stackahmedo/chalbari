import { FormEvent, useState } from 'react';
import { Bell, Check, Play, RefreshCw, ShieldAlert } from 'lucide-react';
import {
  AutomationRule,
  AutomationTrigger,
  Lang,
  NotificationChannel,
  NotificationEvent,
  NotificationTemplate,
  NotificationUsageConfig,
} from '../../types';
import { interpolateTemplate } from '../../utils/notificationEngine';
import { StatusBadge } from './AdminUi';

interface NotificationsModuleProps {
  lang: Lang;
  events: NotificationEvent[];
  rules: AutomationRule[];
  templates: NotificationTemplate[];
  usageConfig: NotificationUsageConfig;
  onMarkAllRead: () => void;
  onRetryEvent: (id: string) => void;
  onSaveRule: (rule: AutomationRule) => void;
  onSaveTemplate: (tpl: NotificationTemplate) => void;
  onSaveUsageConfig: (cfg: NotificationUsageConfig) => void;
  onTestTrigger: (trigger: AutomationTrigger) => void;
}

export function NotificationsModule({
  lang,
  events,
  rules,
  templates,
  usageConfig,
  onMarkAllRead,
  onRetryEvent,
  onSaveRule,
  onSaveTemplate,
  onSaveUsageConfig,
  onTestTrigger,
}: NotificationsModuleProps) {
  const [subTab, setSubTab] = useState<'logs' | 'rules' | 'templates' | 'channels'>('logs');
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleTrigger, setNewRuleTrigger] = useState<AutomationTrigger>('order_created');
  const [newRuleChannel, setNewRuleChannel] = useState<NotificationChannel>('in_app');
  const [pushStatus, setPushStatus] = useState<string>('');

  const sentCount = events.filter((e) => e.status === 'sent').length;
  const failedCount = events.filter((e) => e.status === 'failed').length;
  const unreadCount = events.filter((e) => !e.read).length;

  const handleAddRule = (e: FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;
    const tpl = templates.find((t) => t.trigger === newRuleTrigger) ?? templates[0];
    onSaveRule({
      id: `rule-${Date.now().toString().slice(-5)}`,
      name: newRuleName.trim(),
      trigger: newRuleTrigger,
      conditionSummary: 'All matching events',
      channel: newRuleChannel,
      templateId: tpl?.id ?? 'tpl-order-created',
      delayMinutes: 0,
      priority: 'normal',
      active: true,
      executionCount: 0,
    });
    setNewRuleName('');
  };

  const handleRequestBrowserPush = async () => {
    if (typeof Notification === 'undefined') {
      setPushStatus('Browser Notification API not supported.');
      return;
    }
    const perm = await Notification.requestPermission();
    setPushStatus(`Browser permission: ${perm}`);
    onSaveUsageConfig({ ...usageConfig, browserPushEnabled: perm === 'granted' });
  };

  return (
    <div className="space-y-4">
      {/* Usage & Cost KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3">
          <p className="text-[11px] text-[var(--adm-text-muted)]">Unread In-App</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">{unreadCount}</p>
        </div>
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3">
          <p className="text-[11px] text-[var(--adm-text-muted)]">Sent Successfully</p>
          <p className="mt-1 text-lg font-semibold text-[var(--adm-primary)] tabular-nums">
            {sentCount}
          </p>
        </div>
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3">
          <p className="text-[11px] text-[var(--adm-text-muted)]">Failed / Unconfigured</p>
          <p className="mt-1 text-lg font-semibold text-[#D93025] tabular-nums">{failedCount}</p>
        </div>
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3">
          <p className="text-[11px] text-[var(--adm-text-muted)]">Est. Monthly Cost</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">
            ৳0 {usageConfig.paidChannelsEnabled ? '(Paid On)' : '(Free Tier)'}
          </p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-2">
        <div className="flex flex-wrap gap-1">
          {(
            [
              { id: 'logs', label: 'Delivery Logs' },
              { id: 'rules', label: 'Automation Rules' },
              { id: 'templates', label: 'Bilingual Templates' },
              { id: 'channels', label: 'Channels & Cost Control' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                subTab === t.id
                  ? 'bg-[var(--adm-primary)] text-white'
                  : 'text-[var(--adm-text-muted)] hover:text-[var(--adm-text)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onTestTrigger('order_created')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-xs font-medium cursor-pointer"
          >
            <Play className="w-3 h-3 text-[var(--adm-primary)]" />
            <span>Test Order Trigger</span>
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[var(--adm-border)] text-xs cursor-pointer"
            >
              <Check className="w-3 h-3" />
              <span>Mark All Read</span>
            </button>
          )}
        </div>
      </div>

      {/* LOGS */}
      {subTab === 'logs' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-hidden">
          {events.length === 0 ? (
            <p className="p-8 text-center text-xs text-[var(--adm-text-muted)]">
              No notification events yet. Place an order or click “Test Order Trigger”.
            </p>
          ) : (
            <div className="divide-y divide-[var(--adm-border)]">
              {events.map((ev) => (
                <div key={ev.id} className="p-3.5 flex flex-wrap items-start justify-between gap-3 text-xs">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Bell className="w-3.5 h-3.5 text-[var(--adm-primary)] shrink-0" />
                      <span className="font-semibold">{ev.title}</span>
                      <StatusBadge
                        tone={
                          ev.status === 'sent'
                            ? 'green'
                            : ev.status === 'failed'
                            ? 'red'
                            : 'amber'
                        }
                      >
                        {`${ev.channel} · ${ev.status}`}
                      </StatusBadge>
                    </div>
                    <p className="text-[var(--adm-text-muted)]">{ev.body}</p>
                    {ev.error && <p className="text-[11px] text-[#D93025]">{ev.error}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                      {new Date(ev.createdAt).toLocaleTimeString()}
                    </span>
                    {ev.status === 'failed' && (
                      <button
                        type="button"
                        onClick={() => onRetryEvent(ev.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AUTOMATION RULES */}
      {subTab === 'rules' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddRule}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end text-xs"
          >
            <input
              type="text"
              required
              value={newRuleName}
              onChange={(e) => setNewRuleName(e.target.value)}
              placeholder="Rule name (e.g. Dispatch Alert)"
              className="px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <select
              value={newRuleTrigger}
              onChange={(e) => setNewRuleTrigger(e.target.value as AutomationTrigger)}
              className="px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              <option value="order_created">Order Created</option>
              <option value="order_confirmed">Order Confirmed</option>
              <option value="out_for_delivery">Out for Delivery</option>
              <option value="order_delivered">Order Delivered</option>
              <option value="delivery_failed">Delivery Failed</option>
              <option value="low_inventory">Low Inventory</option>
            </select>
            <select
              value={newRuleChannel}
              onChange={(e) => setNewRuleChannel(e.target.value as NotificationChannel)}
              className="px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              <option value="in_app">In-App</option>
              <option value="telegram">Telegram Bot</option>
              <option value="browser_push">Browser Push</option>
              <option value="email">Email</option>
            </select>
            <button
              type="submit"
              className="py-2 px-3 rounded-lg bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
            >
              Add Automation Rule
            </button>
          </form>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)] text-xs">
            {rules.map((r) => (
              <div key={r.id} className="p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    Trigger: {r.trigger} · Channel: {r.channel} · Runs: {r.executionCount}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSaveRule({ ...r, active: !r.active })}
                  className={`px-2.5 py-1 rounded border font-medium cursor-pointer ${
                    r.active
                      ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] border-[var(--adm-primary)]/30'
                      : 'bg-[var(--adm-surface-alt)] text-[var(--adm-text-muted)] border-[var(--adm-border)]'
                  }`}
                >
                  {r.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BILINGUAL TEMPLATES */}
      {subTab === 'templates' && (
        <div className="space-y-3">
          {templates.map((tpl) => {
            const previewText = interpolateTemplate(lang === 'bn' ? tpl.bodyBn : tpl.bodyEn, {
              customer_name: 'মাহমুদুল হাসান',
              order_id: 'CB-5012',
              order_total: '1,930',
              tracking_url: 'https://chalbari.com/#track/CB-5012',
              delivery_method: 'Saidpur Home Delivery',
            });
            return (
              <div
                key={tpl.id}
                className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{tpl.name}</span>
                  <span className="text-[11px] text-[var(--adm-text-muted)]">{tpl.trigger}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <textarea
                    rows={2}
                    value={tpl.bodyEn}
                    onChange={(e) => onSaveTemplate({ ...tpl, bodyEn: e.target.value })}
                    className="w-full p-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                  />
                  <textarea
                    rows={2}
                    value={tpl.bodyBn}
                    onChange={(e) => onSaveTemplate({ ...tpl, bodyBn: e.target.value })}
                    className="w-full p-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                  />
                </div>
                <p className="p-2 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] text-[11px] text-[var(--adm-text-muted)]">
                  Preview: {previewText}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* CHANNELS & COST CONTROL */}
      {subTab === 'channels' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold">Free & Low-Cost Channels</h3>
            <div className="space-y-2">
              <label className="block text-[11px] text-[var(--adm-text-muted)]">
                Telegram Admin Chat ID (Bot token stored server-side via env)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={usageConfig.telegramChatId}
                  onChange={(e) =>
                    onSaveUsageConfig({ ...usageConfig, telegramChatId: e.target.value })
                  }
                  placeholder="-1001234567890"
                  className="flex-1 px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                />
                <button
                  type="button"
                  onClick={() =>
                    onSaveUsageConfig({
                      ...usageConfig,
                      telegramEnabled: !usageConfig.telegramEnabled,
                    })
                  }
                  className={`px-3 py-1.5 rounded border font-medium cursor-pointer ${
                    usageConfig.telegramEnabled
                      ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] border-[var(--adm-primary)]/30'
                      : 'bg-[var(--adm-surface-alt)] border-[var(--adm-border)]'
                  }`}
                >
                  {usageConfig.telegramEnabled ? 'Enabled' : 'Enable'}
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--adm-border)] flex items-center justify-between">
              <div>
                <p className="font-medium">Browser Push Notifications</p>
                <p className="text-[11px] text-[var(--adm-text-muted)]">
                  {pushStatus || 'Requires explicit browser permission'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRequestBrowserPush}
                className="px-3 py-1.5 rounded bg-[var(--adm-primary)] text-white font-medium cursor-pointer"
              >
                Enable Push
              </button>
            </div>
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-[#F9AB00]" />
              <span>Cost Controls & Paid Channels</span>
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                  Daily Limit
                </label>
                <input
                  type="number"
                  value={usageConfig.dailyLimit}
                  onChange={(e) =>
                    onSaveUsageConfig({
                      ...usageConfig,
                      dailyLimit: Math.max(1, Number(e.target.value) || 500),
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                  Monthly Limit
                </label>
                <input
                  type="number"
                  value={usageConfig.monthlyLimit}
                  onChange={(e) =>
                    onSaveUsageConfig({
                      ...usageConfig,
                      monthlyLimit: Math.max(1, Number(e.target.value) || 10000),
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                />
              </div>
            </div>
            <p className="p-2.5 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] text-[11px] text-[var(--adm-text-muted)]">
              Official WhatsApp Business Cloud API is kept disabled until Meta business verification,
              approved templates, and server webhook secrets are configured.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

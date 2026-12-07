import { FormEvent, useMemo, useState } from 'react';
import {
  Filter,
  MessageSquare,
  Play,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  AutomationCostConfig,
  BusinessEventRecord,
  CustomerActivityEvent,
  HubAutomationRule,
  HubEventName,
  HubTemplate,
  Lang,
  NotificationDeadLetter,
  NotificationDestination,
  NotificationJob,
  NotificationJobStatus,
  NotificationProviderConfig,
  OutboxEntry,
  ProviderType,
  ReportExecutionRecord,
  RuleCondition,
  RuleConditionField,
  RuleConditionOperator,
  RuleDeliveryMode,
  ScheduledReportConfig,
} from '../../types';
import { ALLOWED_TEMPLATE_VARIABLES, EVENT_REGISTRY_LIST } from '../../utils/eventRegistry';
import { PROVIDER_ADAPTERS } from '../../utils/providerAdapters';
import {
  aggregateCustomerActivity,
  evaluateRuleConditions,
  getDhakaDateParts,
  renderHubTemplate,
} from '../../utils/automationHubEngine';
import { StatusBadge } from './AdminUi';

export type AutomationSubTab =
  | 'overview'
  | 'events'
  | 'rules'
  | 'destinations'
  | 'integrations'
  | 'templates'
  | 'reports'
  | 'customer-activity'
  | 'security'
  | 'queue'
  | 'costs-settings';

interface AutomationCenterModuleProps {
  lang: Lang;
  initialTab?: AutomationSubTab;
  providers: NotificationProviderConfig[];
  destinations: NotificationDestination[];
  rules: HubAutomationRule[];
  templates: HubTemplate[];
  businessEvents: BusinessEventRecord[];
  outbox: OutboxEntry[];
  jobs: NotificationJob[];
  deadLetters: NotificationDeadLetter[];
  scheduledReports: ScheduledReportConfig[];
  reportHistory: ReportExecutionRecord[];
  customerActivity: CustomerActivityEvent[];
  costConfig: AutomationCostConfig;
  onSaveProvider: (provider: NotificationProviderConfig) => void;
  onSaveDestination: (dest: NotificationDestination) => void;
  onSaveRule: (rule: HubAutomationRule) => void;
  onDeleteRule: (ruleId: string) => void;
  onSaveTemplate: (tpl: HubTemplate) => void;
  onEmitTestEvent: (eventName: HubEventName, payload?: Record<string, string | number>) => void;
  onRetryJob: (jobId: string) => void;
  onCancelJob: (jobId: string) => void;
  onSaveScheduledReport: (report: ScheduledReportConfig) => void;
  onRunScheduledReportNow: (reportId: string) => { ok: boolean; message: string };
  onSaveCostConfig: (cfg: AutomationCostConfig) => void;
}

const SUB_TABS: { id: AutomationSubTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'events', label: 'Event Manager' },
  { id: 'rules', label: 'Automation Rules' },
  { id: 'destinations', label: 'Destinations' },
  { id: 'integrations', label: 'Integrations (WA / TG / Email / Push)' },
  { id: 'templates', label: 'Templates' },
  { id: 'reports', label: 'Scheduled Reports' },
  { id: 'customer-activity', label: 'Customer Activity' },
  { id: 'security', label: 'Security Alerts' },
  { id: 'queue', label: 'Queue, Logs & DLQ' },
  { id: 'costs-settings', label: 'Usage, Costs & Settings' },
];

export function AutomationCenterModule({
  lang,
  initialTab = 'overview',
  providers,
  destinations,
  rules,
  templates,
  businessEvents,
  outbox,
  jobs,
  deadLetters,
  scheduledReports,
  reportHistory,
  customerActivity,
  costConfig,
  onSaveProvider,
  onSaveDestination,
  onSaveRule,
  onDeleteRule,
  onSaveTemplate,
  onEmitTestEvent,
  onRetryJob,
  onCancelJob,
  onSaveScheduledReport,
  onRunScheduledReportNow,
  onSaveCostConfig,
}: AutomationCenterModuleProps) {
  const [tab, setTab] = useState<AutomationSubTab>(initialTab);
  const [testNotice, setTestNotice] = useState<string | null>(null);

  // Filters
  const [queueFilterEvent, setQueueFilterEvent] = useState<string>('all');
  const [queueFilterProvider, setQueueFilterProvider] = useState<string>('all');
  const [queueFilterStatus, setQueueFilterStatus] = useState<string>('all');
  const [registrySearch, setRegistrySearch] = useState('');

  // Rule builder state
  const [ruleName, setRuleName] = useState('');
  const [ruleDesc, setRuleDesc] = useState('');
  const [ruleEvent, setRuleEvent] = useState<HubEventName>('order.created');
  const [ruleLogic, setRuleLogic] = useState<'AND' | 'OR'>('AND');
  const [ruleConditions, setRuleConditions] = useState<RuleCondition[]>([]);
  const [ruleDestIds, setRuleDestIds] = useState<string[]>(['dest-orders']);
  const [ruleTemplateId, setRuleTemplateId] = useState<string>(templates[0]?.id ?? 'htpl-order-created');
  const [ruleMode, setRuleMode] = useState<RuleDeliveryMode>('instant');
  const [rulePriority, setRulePriority] = useState<'low' | 'normal' | 'high' | 'critical'>('normal');
  const [ruleCooldown, setRuleCooldown] = useState(0);
  const [dryRunResult, setDryRunResult] = useState<string | null>(null);

  // Destination editor state
  const [destName, setDestName] = useState('');
  const [destSegment, setDestSegment] = useState<NotificationDestination['segment']>('Orders');
  const [destProvider, setDestProvider] = useState<ProviderType>('telegram');
  const [destExternalId, setDestExternalId] = useState('');
  const [destSensitivity, setDestSensitivity] = useState<NotificationDestination['sensitivity']>('internal');

  // Template editor state
  const [tplName, setTplName] = useState('');
  const [tplTitleEn, setTplTitleEn] = useState('Order #{{order.number}} Update');
  const [tplTitleBn, setTplTitleBn] = useState('অর্ডার #{{order.number}} আপডেট');
  const [tplBodyEn, setTplBodyEn] = useState('Order #{{order.number}} total ৳{{order.total}}. {{#if delivery.zone}}Zone: {{delivery.zone}}.{{/if}} View: {{dashboard.link}}');
  const [tplBodyBn, setTplBodyBn] = useState('অর্ডার #{{order.number}} মোট ৳{{order.total}}। ড্যাশবোর্ড: {{dashboard.link}}');

  const dhakaToday = getDhakaDateParts().dateStr;
  const activeRulesCount = rules.filter((r) => r.enabled).length;
  const enabledDestinationsCount = destinations.filter((d) => d.enabled).length;
  const connectedProvidersCount = providers.filter((p) => p.enabled && p.configured).length;
  const eventsTodayCount = businessEvents.filter((e) => e.createdAt.startsWith(dhakaToday)).length;
  const submittedCount = jobs.filter((j) => j.status === 'submitted').length;
  const deliveredCount = jobs.filter((j) => j.status === 'delivered').length;
  const failedCount = jobs.filter((j) => j.status === 'failed' || j.status === 'dead_letter').length;
  const pendingCount = jobs.filter((j) => j.status === 'pending' || j.status === 'retry_scheduled').length;
  const totalEstimatedCostBdt = jobs.reduce((s, j) => s + j.estimatedCostBdt, 0);

  const filteredJobs = useMemo(() => {
    return jobs.filter((j) => {
      if (queueFilterEvent !== 'all' && j.eventName !== queueFilterEvent) return false;
      if (queueFilterProvider !== 'all' && j.provider !== queueFilterProvider) return false;
      if (queueFilterStatus !== 'all' && j.status !== queueFilterStatus) return false;
      return true;
    });
  }, [jobs, queueFilterEvent, queueFilterProvider, queueFilterStatus]);

  const activitySummary = useMemo(
    () => aggregateCustomerActivity(customerActivity),
    [customerActivity]
  );

  const securityJobs = useMemo(
    () => jobs.filter((j) => j.eventName.startsWith('auth.') || j.eventName.startsWith('security.')),
    [jobs]
  );

  const handleCreateRule = (e: FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim() || ruleDestIds.length === 0) return;
    const nowIso = new Date().toISOString();
    onSaveRule({
      id: `hrule-${Date.now().toString(36)}`,
      name: ruleName.trim(),
      description: ruleDesc.trim() || `${ruleEvent} -> ${ruleDestIds.join(', ')}`,
      triggerEvent: ruleEvent,
      conditionLogic: ruleLogic,
      conditions: ruleConditions,
      destinationIds: ruleDestIds,
      templateId: ruleTemplateId,
      priority: rulePriority,
      deliveryMode: ruleMode,
      delayMinutes: ruleMode === 'delayed' ? 5 : 0,
      maxRetries: 3,
      cooldownMinutes: ruleCooldown,
      enabled: true,
      executionCount: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    setRuleName('');
    setRuleDesc('');
    setRuleConditions([]);
    setTestNotice('Automation rule saved & logged.');
  };

  const handleDryRunRule = () => {
    const samplePayload: Record<string, string | number> = {
      'order.number': 'CB-9001',
      'order.total': 3200,
      'order.status': 'confirmed',
      'delivery.zone': 'saidpur',
      'delivery.method': 'local_home',
      'payment.method': 'bkash',
      'payment.status': 'paid',
      'customer.type': 'retail',
      'user.role': 'administrator',
      'inventory.available_quantity': 6,
      'event.severity': 'high',
      'event.hour_dhaka': 15,
      'sales.channel': 'storefront',
      'dashboard.link': '/admin#orders',
    };
    const mockRule: HubAutomationRule = {
      id: 'dry-run',
      name: ruleName || 'Preview Rule',
      description: '',
      triggerEvent: ruleEvent,
      conditionLogic: ruleLogic,
      conditions: ruleConditions,
      destinationIds: ruleDestIds,
      templateId: ruleTemplateId,
      priority: rulePriority,
      deliveryMode: ruleMode,
      delayMinutes: 0,
      maxRetries: 3,
      cooldownMinutes: ruleCooldown,
      enabled: true,
      executionCount: 0,
      createdAt: '',
      updatedAt: '',
    };
    const matched = evaluateRuleConditions(mockRule, samplePayload);
    const tpl = templates.find((t) => t.id === ruleTemplateId) ?? templates[0];
    const rendered = tpl
      ? renderHubTemplate(lang === 'bn' ? tpl.bodyBn : tpl.bodyEn, samplePayload)
      : '';
    setDryRunResult(
      matched
        ? `MATCHED (${ruleLogic}): Would queue for ${ruleDestIds.length} destination(s). Preview: "${rendered}"`
        : `NOT MATCHED: Conditions evaluated to false against sample order (৳3,200, saidpur, bkash).`
    );
  };

  const handleAddDestination = (e: FormEvent) => {
    e.preventDefault();
    if (!destName.trim()) return;
    const provCfg = providers.find((p) => p.id === destProvider);
    onSaveDestination({
      id: `dest-${Date.now().toString(36)}`,
      displayName: destName.trim(),
      description: `${destSegment} destination via ${destProvider}`,
      segment: destSegment,
      provider: destProvider,
      destinationType:
        destProvider === 'whatsapp_groups'
          ? 'whatsapp_group'
          : destProvider === 'whatsapp_cloud'
          ? 'whatsapp_recipient'
          : destProvider === 'telegram'
          ? 'telegram_group'
          : destProvider === 'email'
          ? 'email_list'
          : destProvider === 'web_push'
          ? 'web_push_topic'
          : destProvider === 'external_gateway'
          ? 'webhook'
          : 'in_app_feed',
      externalIdentifier: destExternalId.trim(),
      authorizedRoles: ['owner', 'administrator'],
      sensitivity: destSensitivity,
      enabled: Boolean(provCfg?.enabled && provCfg?.configured),
      priority: 'normal',
      rateLimitPerHour: 60,
      fallbackDestinationId: 'dest-orders',
      connectionStatus: provCfg?.enabled && provCfg?.configured ? 'ready' : 'unconfigured',
    });
    setDestName('');
    setDestExternalId('');
    setTestNotice('Destination created (kept safe/unconfigured until provider verified).');
  };

  const handleAddTemplate = (e: FormEvent) => {
    e.preventDefault();
    if (!tplName.trim()) return;
    onSaveTemplate({
      id: `htpl-${Date.now().toString(36)}`,
      name: tplName.trim(),
      eventCategory: 'orders',
      format: 'plain_text',
      titleEn: tplTitleEn,
      titleBn: tplTitleBn,
      bodyEn: tplBodyEn,
      bodyBn: tplBodyBn,
      approvedForWhatsApp: false,
      active: true,
      version: 1,
      versions: [
        {
          version: 1,
          bodyEn: tplBodyEn,
          bodyBn: tplBodyBn,
          updatedBy: 'tohriyo',
          updatedAt: new Date().toISOString(),
          changeNote: 'Created in Template Builder',
        },
      ],
    });
    setTplName('');
    setTestNotice('Bilingual template saved with allowlisted variable validation.');
  };

  return (
    <div className="space-y-4">
      {/* Sub-navigation bar */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {SUB_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                tab === t.id
                  ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] font-semibold'
                  : 'text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            onEmitTestEvent('order.created', {
              'order.number': `TEST-${Math.floor(100 + Math.random() * 900)}`,
              'order.total': 1950,
              'order.status': 'confirmed',
              'delivery.zone': 'saidpur',
              'payment.method': 'bkash',
              'payment.status': 'paid',
              'dashboard.link': '/admin#orders',
            });
            setTestNotice('Emitted isolated test order.created event through transactional outbox.');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--adm-primary)] hover:bg-[var(--adm-primary-hover)] text-white text-xs font-semibold cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          Test Outbox Event
        </button>
      </div>

      {testNotice && (
        <div className="bg-[#E6F4EA] border border-[#188038]/30 text-[#137333] text-xs px-3 py-2 rounded-lg flex items-center justify-between">
          <span>{testNotice}</span>
          <button type="button" onClick={() => setTestNotice(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* 1. OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {[
              { label: 'Active Rules', value: activeRulesCount, tone: '' },
              { label: 'Enabled Destinations', value: enabledDestinationsCount, tone: '' },
              { label: 'Connected Providers', value: connectedProvidersCount, tone: 'text-[#188038]' },
              { label: 'Events Today (Dhaka)', value: eventsTodayCount, tone: '' },
              { label: 'Submitted / Delivered', value: `${submittedCount}/${deliveredCount}`, tone: 'text-[#188038]' },
              { label: 'Failed / Pending', value: `${failedCount}/${pendingCount}`, tone: failedCount > 0 ? 'text-[#D93025]' : '' },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3"
              >
                <p className="text-[11px] text-[var(--adm-text-muted)]">{kpi.label}</p>
                <p className={`mt-1 text-lg font-semibold tabular-nums ${kpi.tone}`}>{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Recent Automation Delivery Activity</h3>
                <span className="text-[11px] text-[var(--adm-text-muted)]">
                  Est. Cost: ৳{totalEstimatedCostBdt.toFixed(2)} · Scheduled Reports: {scheduledReports.filter((r) => r.enabled).length}
                </span>
              </div>
              {jobs.length === 0 ? (
                <p className="text-xs text-[var(--adm-text-muted)] py-6 text-center">
                  No automation jobs queued yet. Click "Test Outbox Event" or perform an admin/order action.
                </p>
              ) : (
                <div className="divide-y divide-[var(--adm-border)] max-h-80 overflow-y-auto">
                  {jobs.slice(0, 12).map((job) => (
                    <div key={job.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge
                            tone={
                              job.status === 'delivered' || job.status === 'submitted'
                                ? 'green'
                                : job.status === 'failed' || job.status === 'dead_letter'
                                ? 'red'
                                : 'amber'
                            }
                          >{job.status}</StatusBadge>
                          <span className="font-mono text-[11px] font-semibold">{job.eventName}</span>
                          <span className="text-[var(--adm-text-muted)]">→ {job.provider}</span>
                        </div>
                        <p className="font-medium mt-1 truncate">{job.title}</p>
                        <p className="text-[11px] text-[var(--adm-text-muted)] truncate">{job.body}</p>
                        {job.lastError && <p className="text-[11px] text-[#D93025] mt-0.5">{job.lastError}</p>}
                      </div>
                      <span className="text-[11px] text-[var(--adm-text-muted)] shrink-0 tabular-nums">
                        {new Date(job.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 text-xs">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-[#188038]" />
                WhatsApp & Paid Gate Readiness
              </h3>
              <p className="text-[var(--adm-text-muted)] leading-relaxed">
                Provider-independent architecture is active. Official WhatsApp Cloud & Groups adapters are safely{' '}
                <strong>disabled</strong> until Meta Business verification, server credentials, and approved templates are configured.
              </p>
              <div className="space-y-1.5 pt-2 border-t border-[var(--adm-border)]">
                <p className="font-semibold">Pipeline Architecture</p>
                <p className="text-[11px] text-[var(--adm-text-muted)] font-mono">
                  Event → Outbox → Rules → PII Filter → Template → Queue → Adapter → Destination
                </p>
              </div>
              <div className="space-y-1 pt-2 border-t border-[var(--adm-border)]">
                <p className="font-semibold">Guardrails Active</p>
                <ul className="list-disc pl-4 space-y-1 text-[11px] text-[var(--adm-text-muted)]">
                  <li>Zero secrets/OTPs/tokens in event payloads</li>
                  <li>Idempotent outbox duplicate suppression</li>
                  <li>Provider failure never blocks orders/payments</li>
                  <li>Ordinary WhatsApp groups never assumed</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. EVENT MANAGER */}
      {tab === 'events' && (
        <div className="space-y-4">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold">Typed Event Registry (v1.0 · {EVENT_REGISTRY_LIST.length} Events)</h3>
                <p className="text-xs text-[var(--adm-text-muted)]">
                  Centralized catalog of legitimate operational events across 9 business domains.
                </p>
              </div>
              <input
                type="text"
                placeholder="Search event name or domain..."
                value={registrySearch}
                onChange={(e) => setRegistrySearch(e.target.value)}
                className="px-3 py-1.5 text-xs bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg w-64"
              />
            </div>
            <div className="max-h-72 overflow-y-auto border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
              {EVENT_REGISTRY_LIST.filter(
                (e) =>
                  !registrySearch.trim() ||
                  e.eventName.toLowerCase().includes(registrySearch.toLowerCase()) ||
                  e.category.toLowerCase().includes(registrySearch.toLowerCase())
              ).map((ev) => (
                <div key={ev.eventName} className="px-3 py-2 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-mono font-semibold text-[#188038]">{ev.eventName}</span>
                    <span className="ml-2 text-[11px] text-[var(--adm-text-muted)]">({ev.category})</span>
                    <p className="text-[11px] text-[var(--adm-text-muted)]">{ev.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge tone={ev.sensitivity === 'restricted' ? 'red' : 'neutral'}>{ev.sensitivity}</StatusBadge>
                    <button
                      type="button"
                      onClick={() => onEmitTestEvent(ev.eventName)}
                      className="px-2 py-1 rounded border border-[var(--adm-border)] text-[11px] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                    >
                      Emit Test
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Transactional Outbox ({outbox.length} entries)</h3>
            <div className="max-h-56 overflow-y-auto divide-y divide-[var(--adm-border)] text-xs">
              {outbox.slice(0, 20).map((ob) => (
                <div key={ob.id} className="py-2 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-mono font-semibold">{ob.eventName}</span>
                    <span className="ml-2 text-[11px] text-[var(--adm-text-muted)]">Event {ob.eventId}</span>
                  </div>
                  <StatusBadge tone={ob.status === 'processed' ? 'green' : 'amber'}>{ob.status}</StatusBadge>
                </div>
              ))}
              {outbox.length === 0 && (
                <p className="py-4 text-center text-[var(--adm-text-muted)]">Outbox is empty.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. VISUAL AUTOMATION RULE BUILDER */}
      {tab === 'rules' && (
        <div className="space-y-4">
          <form
            onSubmit={handleCreateRule}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 text-xs"
          >
            <h3 className="text-sm font-semibold">No-Code Automation Rule Builder</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Rule Name</label>
                <input
                  required
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  placeholder="e.g. High-Value bKash Order Alert"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Trigger Event</label>
                <select
                  value={ruleEvent}
                  onChange={(e) => setRuleEvent(e.target.value as HubEventName)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                >
                  {EVENT_REGISTRY_LIST.map((ev) => (
                    <option key={ev.eventName} value={ev.eventName}>
                      {ev.eventName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Template</label>
                <select
                  value={ruleTemplateId}
                  onChange={(e) => setRuleTemplateId(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Delivery Mode</label>
                <select
                  value={ruleMode}
                  onChange={(e) => setRuleMode(e.target.value as RuleDeliveryMode)}
                  className="w-full px-2 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                >
                  <option value="instant">Instant</option>
                  <option value="delayed">Delayed (5m)</option>
                  <option value="hourly_digest">Hourly Digest</option>
                  <option value="daily_digest">Daily Digest</option>
                  <option value="weekly_digest">Weekly Digest</option>
                  <option value="monthly_digest">Monthly Digest</option>
                  <option value="threshold_based">Threshold-based</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Priority</label>
                <select
                  value={rulePriority}
                  onChange={(e) => setRulePriority(e.target.value as 'low' | 'normal' | 'high' | 'critical')}
                  className="w-full px-2 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Condition Logic</label>
                <select
                  value={ruleLogic}
                  onChange={(e) => setRuleLogic(e.target.value as 'AND' | 'OR')}
                  className="w-full px-2 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                >
                  <option value="AND">ALL conditions (AND)</option>
                  <option value="OR">ANY condition (OR)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Cooldown (min)</label>
                <input
                  type="number"
                  min={0}
                  value={ruleCooldown}
                  onChange={(e) => setRuleCooldown(Number(e.target.value))}
                  className="w-full px-2 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] tabular-nums"
                />
              </div>
            </div>

            {/* Conditions builder */}
            <div className="p-3 rounded-lg bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Conditions ({ruleConditions.length}) — No arbitrary code</span>
                <button
                  type="button"
                  onClick={() =>
                    setRuleConditions((prev) => [
                      ...prev,
                      { id: `c-${Date.now()}`, field: 'order.total', operator: 'gte', value: '2000' },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Condition
                </button>
              </div>
              {ruleConditions.map((c, idx) => (
                <div key={c.id} className="grid grid-cols-4 gap-2 items-center">
                  <select
                    value={c.field}
                    onChange={(e) =>
                      setRuleConditions((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, field: e.target.value as RuleConditionField } : x))
                      )
                    }
                    className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                  >
                    <option value="order.total">Order Amount (৳)</option>
                    <option value="order.status">Order Status</option>
                    <option value="delivery.method">Delivery Method</option>
                    <option value="delivery.zone">Delivery Zone</option>
                    <option value="payment.method">Payment Method</option>
                    <option value="payment.status">Payment Status</option>
                    <option value="customer.type">Customer Type</option>
                    <option value="user.role">User Role</option>
                    <option value="inventory.available_quantity">Stock Quantity</option>
                    <option value="event.severity">Event Severity</option>
                    <option value="event.hour_dhaka">Hour (Asia/Dhaka)</option>
                    <option value="sales.channel">Sales Channel</option>
                  </select>
                  <select
                    value={c.operator}
                    onChange={(e) =>
                      setRuleConditions((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, operator: e.target.value as RuleConditionOperator } : x))
                      )
                    }
                    className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                  >
                    <option value="eq">=</option>
                    <option value="neq">!=</option>
                    <option value="gt">&gt;</option>
                    <option value="gte">&gt;=</option>
                    <option value="lt">&lt;</option>
                    <option value="lte">&lt;=</option>
                    <option value="contains">contains</option>
                    <option value="in">in list</option>
                  </select>
                  <input
                    value={c.value}
                    onChange={(e) =>
                      setRuleConditions((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x))
                      )
                    }
                    className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                  />
                  <button
                    type="button"
                    onClick={() => setRuleConditions((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-[#D93025] justify-self-start cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                Destinations (multi-select supported)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {destinations.map((d) => {
                  const selected = ruleDestIds.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() =>
                        setRuleDestIds((prev) =>
                          selected ? prev.filter((x) => x !== d.id) : [...prev, d.id]
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer ${
                        selected
                          ? 'bg-[#E6F4EA] border-[#188038] text-[#137333] font-semibold'
                          : 'border-[var(--adm-border)] text-[var(--adm-text-muted)]'
                      }`}
                    >
                      {d.segment}: {d.displayName}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
              >
                Save Automation Rule
              </button>
              <button
                type="button"
                onClick={handleDryRunRule}
                className="px-3 py-1.5 rounded-lg border border-[var(--adm-border)] hover:bg-[var(--adm-surface-alt)] font-medium cursor-pointer"
              >
                Dry-Run Preview
              </button>
            </div>
            {dryRunResult && (
              <p className="p-2.5 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] text-[11px]">
                {dryRunResult}
              </p>
            )}
          </form>

          {/* Existing rules */}
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)] text-xs">
            {rules.map((r) => (
              <div key={r.id} className="p-3 flex items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{r.name}</span>
                    <span className="font-mono text-[11px] text-[#188038]">{r.triggerEvent}</span>
                    <StatusBadge tone="neutral">{r.deliveryMode}</StatusBadge>
                    <StatusBadge tone="green">{`runs: ${r.executionCount}`}</StatusBadge>
                  </div>
                  <p className="text-[11px] text-[var(--adm-text-muted)] mt-0.5">
                    {r.description} · Destinations: {r.destinationIds.join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSaveRule({ ...r, enabled: !r.enabled, updatedAt: new Date().toISOString() })}
                    className={`px-2.5 py-1 rounded border text-[11px] font-medium cursor-pointer ${
                      r.enabled
                        ? 'bg-[#E6F4EA] text-[#137333] border-[#188038]/30'
                        : 'bg-[var(--adm-surface-alt)] text-[var(--adm-text-muted)] border-[var(--adm-border)]'
                    }`}
                  >
                    {r.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRule(r.id)}
                    className="p-1 text-[#D93025] cursor-pointer"
                    title="Delete rule"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. DESTINATIONS */}
      {tab === 'destinations' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddDestination}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-5 gap-2 items-end text-xs"
          >
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Display Name</label>
              <input
                required
                value={destName}
                onChange={(e) => setDestName(e.target.value)}
                placeholder="e.g. Dispatch Telegram Group"
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Segment</label>
              <select
                value={destSegment}
                onChange={(e) => setDestSegment(e.target.value as NotificationDestination['segment'])}
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
              >
                {['Orders', 'Delivery', 'Finance', 'Daily Reports', 'Security', 'Customer Activity', 'Inventory', 'Wholesale', 'System Alerts', 'Management'].map((seg) => (
                  <option key={seg} value={seg}>{seg}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Provider</label>
              <select
                value={destProvider}
                onChange={(e) => setDestProvider(e.target.value as ProviderType)}
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
              >
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>{p.displayName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">External Group / ID</label>
              <input
                value={destExternalId}
                onChange={(e) => setDestExternalId(e.target.value)}
                placeholder="Configured when ready (never hardcoded)"
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
              />
            </div>
            <button
              type="submit"
              className="py-1.5 px-3 rounded bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
            >
              Add Destination
            </button>
          </form>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)] text-xs">
            {destinations.map((d) => (
              <div key={d.id} className="p-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{d.displayName}</span>
                    <StatusBadge tone="green">{d.segment}</StatusBadge>
                    <StatusBadge tone="neutral">{d.provider}</StatusBadge>
                    <StatusBadge tone={d.sensitivity === 'restricted' ? 'red' : 'amber'}>{d.sensitivity}</StatusBadge>
                  </div>
                  <p className="text-[11px] text-[var(--adm-text-muted)] mt-0.5">
                    {d.description} · Roles: {d.authorizedRoles.join(', ')} · Rate limit: {d.rateLimitPerHour}/hr
                    {d.fallbackDestinationId ? ` · Fallback: ${d.fallbackDestinationId}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const prov = providers.find((p) => p.id === d.provider);
                      if (!prov) return;
                      const res = PROVIDER_ADAPTERS[d.provider].testDestination(prov, d);
                      setTestNotice(res.message);
                    }}
                    className="px-2 py-1 rounded border border-[var(--adm-border)] text-[11px] cursor-pointer"
                  >
                    Test
                  </button>
                  <button
                    type="button"
                    onClick={() => onSaveDestination({ ...d, enabled: !d.enabled })}
                    className={`px-2.5 py-1 rounded border text-[11px] font-medium cursor-pointer ${
                      d.enabled
                        ? 'bg-[#E6F4EA] text-[#137333] border-[#188038]/30'
                        : 'bg-[var(--adm-surface-alt)] text-[var(--adm-text-muted)] border-[var(--adm-border)]'
                    }`}
                  >
                    {d.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. INTEGRATIONS */}
      {tab === 'integrations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {providers.map((p) => {
            const isWa = p.id === 'whatsapp_cloud' || p.id === 'whatsapp_groups';
            return (
              <div
                key={p.id}
                className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold">{p.displayName}</h4>
                    <p className="text-[11px] text-[var(--adm-text-muted)]">{p.notes}</p>
                  </div>
                  <StatusBadge
                    tone={p.enabled && p.configured ? 'green' : 'amber'}
                  >{p.enabled && p.configured ? 'Connected' : 'Disabled / Safe'}</StatusBadge>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <StatusBadge tone={p.capabilities.isPaid ? 'amber' : 'green'}>{p.capabilities.isPaid ? `Paid (~৳${p.capabilities.estimatedCostPerMsgBdt}/msg)` : 'Free Tier'}</StatusBadge>
                  {p.capabilities.supportsGroupRouting && <StatusBadge tone="neutral">Group Routing</StatusBadge>}
                  {p.capabilities.requiresTemplateApproval && <StatusBadge tone="red">Approved Template Req.</StatusBadge>}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const res = PROVIDER_ADAPTERS[p.id].testConnection(p);
                      setTestNotice(res.message);
                    }}
                    className="px-2.5 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                  >
                    Test Adapter
                  </button>
                  {!isWa && p.id !== 'in_app' && (
                    <button
                      type="button"
                      onClick={() =>
                        onSaveProvider({
                          ...p,
                          enabled: !p.enabled,
                          status: !p.enabled ? (p.configured ? 'connected' : 'misconfigured') : 'disabled',
                        })
                      }
                      className="px-2.5 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                    >
                      {p.enabled ? 'Disable' : 'Enable'}
                    </button>
                  )}
                  {isWa && (
                    <span className="text-[11px] text-[#B06000]">
                      Locked until server Meta secrets & eligibility are verified
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. TEMPLATES */}
      {tab === 'templates' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddTemplate}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 text-xs"
          >
            <h3 className="text-sm font-semibold">Message Template Builder (Allowlisted Variables Only)</h3>
            <div className="flex flex-wrap gap-1">
              {ALLOWED_TEMPLATE_VARIABLES.slice(0, 14).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setTplBodyEn((prev) => `${prev} {{${v}}}`)}
                  className="px-2 py-0.5 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] font-mono text-[10px] cursor-pointer"
                >
                  {`{{${v}}}`}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                required
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="Template Name"
                className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
              />
              <input
                value={tplTitleEn}
                onChange={(e) => setTplTitleEn(e.target.value)}
                placeholder="Title (EN)"
                className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
              />
              <input
                value={tplTitleBn}
                onChange={(e) => setTplTitleBn(e.target.value)}
                placeholder="Title (বাংলা)"
                className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <textarea
                rows={3}
                value={tplBodyEn}
                onChange={(e) => setTplBodyEn(e.target.value)}
                className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
              />
              <textarea
                rows={3}
                value={tplBodyBn}
                onChange={(e) => setTplBodyBn(e.target.value)}
                className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 rounded bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
            >
              Save Template
            </button>
          </form>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)] text-xs">
            {templates.map((t) => (
              <div key={t.id} className="p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{t.name} (v{t.version})</span>
                  <StatusBadge tone="neutral">{t.format}</StatusBadge>
                </div>
                <p className="text-[11px] text-[var(--adm-text-muted)]">EN: {t.bodyEn}</p>
                <p className="text-[11px] text-[var(--adm-text-muted)]">BN: {t.bodyBn}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. SCHEDULED REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
            {scheduledReports.map((rep) => (
              <div key={rep.id} className="p-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{rep.name}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    Cadence: {rep.cadence} · Schedule: {rep.timeDhaka} Asia/Dhaka · Destination: {rep.destinationId}
                    {rep.lastExecutedAt ? ` · Last run: ${new Date(rep.lastExecutedAt).toLocaleString()}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const res = onRunScheduledReportNow(rep.id);
                      setTestNotice(res.message);
                    }}
                    className="px-2.5 py-1 rounded bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
                  >
                    Run & Verify Now
                  </button>
                  <button
                    type="button"
                    onClick={() => onSaveScheduledReport({ ...rep, enabled: !rep.enabled })}
                    className="px-2.5 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                  >
                    {rep.enabled ? 'Enabled' : 'Paused'}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h4 className="font-semibold">Report Execution History ({reportHistory.length})</h4>
            {reportHistory.slice(0, 10).map((h) => (
              <div key={h.id} className="p-2.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{h.periodLabel}</span>
                  <StatusBadge tone="green">{h.status}</StatusBadge>
                </div>
                <p className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                  Orders: {String(h.metrics.ordersCompleted)}/{String(h.metrics.ordersReceived)} · Net Sales: ৳{String(h.metrics.netSalesBdt)} · Gross Profit: ৳{String(h.metrics.grossProfitBdt)} · Expenses: ৳{String(h.metrics.operatingExpensesBdt)} · COD Due: ৳{String(h.metrics.outstandingCodBdt)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. CUSTOMER ACTIVITY */}
      {tab === 'customer-activity' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Privacy-Conscious Customer Activity Digest</h3>
              <p className="text-[11px] text-[var(--adm-text-muted)]">
                Aggregated counts only — passwords, payment credentials, and private form contents are never collected.
              </p>
            </div>
            <StatusBadge tone="green">{`Sessions: ${activitySummary.uniqueSessions}`}</StatusBadge>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {Object.entries(activitySummary.counts).map(([k, v]) => (
              <div key={k} className="p-2.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]">
                <p className="text-[11px] text-[var(--adm-text-muted)] font-mono">{k}</p>
                <p className="text-base font-semibold tabular-nums mt-0.5">{v}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. SECURITY ALERTS */}
      {tab === 'security' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[#D93025]" />
                Security Notification Stream (Isolated from General Channels)
              </h3>
              <p className="text-[11px] text-[var(--adm-text-muted)]">
                Immediate alerts for admin logins, failed logins, password & permission changes. Secrets/OTPs/tokens excluded.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onEmitTestEvent('auth.login_failed', {
                  'security.actor': 'unknown_probe',
                  'security.device_masked': 'Chrome / Windows (Masked IP)',
                  'dashboard.link': '/admin#activity-logs',
                })
              }
              className="px-2.5 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
            >
              Simulate Failed Login Alert
            </button>
          </div>
          <div className="divide-y divide-[var(--adm-border)]">
            {securityJobs.map((j) => (
              <div key={j.id} className="py-2 flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-semibold text-[#D93025]">{j.eventName}</span>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">{j.body}</p>
                </div>
                <StatusBadge tone="red">{j.status}</StatusBadge>
              </div>
            ))}
            {securityJobs.length === 0 && (
              <p className="py-6 text-center text-[var(--adm-text-muted)]">No security alerts recorded yet.</p>
            )}
          </div>
        </div>
      )}

      {/* 10. QUEUE, LOGS & DEAD LETTER */}
      {tab === 'queue' && (
        <div className="space-y-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 flex flex-wrap gap-2 items-center">
            <Filter className="w-3.5 h-3.5 text-[var(--adm-text-muted)]" />
            <select
              value={queueFilterProvider}
              onChange={(e) => setQueueFilterProvider(e.target.value)}
              className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
            >
              <option value="all">All Providers</option>
              {providers.map((p) => (
                <option key={p.id} value={p.id}>{p.displayName}</option>
              ))}
            </select>
            <select
              value={queueFilterStatus}
              onChange={(e) => setQueueFilterStatus(e.target.value)}
              className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
            >
              <option value="all">All Statuses</option>
              {(['pending', 'processing', 'submitted', 'delivered', 'failed', 'retry_scheduled', 'skipped', 'cancelled', 'dead_letter'] as NotificationJobStatus[]).map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
            <select
              value={queueFilterEvent}
              onChange={(e) => setQueueFilterEvent(e.target.value)}
              className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
            >
              <option value="all">All Events</option>
              {EVENT_REGISTRY_LIST.map((ev) => (
                <option key={ev.eventName} value={ev.eventName}>{ev.eventName}</option>
              ))}
            </select>
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
            {filteredJobs.slice(0, 50).map((job) => (
              <div key={job.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge
                      tone={job.status === 'delivered' || job.status === 'submitted' ? 'green' : job.status === 'failed' || job.status === 'dead_letter' ? 'red' : 'amber'}
                    >{job.status}</StatusBadge>
                    <span className="font-mono font-semibold">{job.eventName}</span>
                    <span className="text-[var(--adm-text-muted)]">· attempts: {job.attempts}/{job.maxRetries}</span>
                  </div>
                  <p className="font-medium mt-0.5">{job.title}</p>
                  {job.lastError && <p className="text-[11px] text-[#D93025]">{job.lastError}</p>}
                </div>
                <div className="flex items-center gap-1.5">
                  {(job.status === 'failed' || job.status === 'retry_scheduled' || job.status === 'dead_letter') && (
                    <button
                      type="button"
                      onClick={() => onRetryJob(job.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> Retry
                    </button>
                  )}
                  {(job.status === 'pending' || job.status === 'retry_scheduled') && (
                    <button
                      type="button"
                      onClick={() => onCancelJob(job.id)}
                      className="px-2 py-1 rounded border border-[var(--adm-border)] text-[#D93025] cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {deadLetters.length > 0 && (
            <div className="bg-[var(--adm-surface)] border border-red-200 rounded-lg p-3 space-y-2">
              <h4 className="font-semibold text-[#D93025]">Dead-Letter Queue ({deadLetters.length})</h4>
              {deadLetters.map((d) => (
                <div key={d.id} className="text-[11px] text-[var(--adm-text-muted)]">
                  <strong className="text-[var(--adm-text)]">{d.eventName}</strong> via {d.provider}: {d.finalError}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 11. USAGE, COSTS & SETTINGS */}
      {tab === 'costs-settings' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 max-w-2xl text-xs">
          <h3 className="text-sm font-semibold">Cost Controls, Quiet Hours & Retention</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Daily Limit</label>
              <input
                type="number"
                value={costConfig.dailyMessageLimit}
                onChange={(e) => onSaveCostConfig({ ...costConfig, dailyMessageLimit: Number(e.target.value) })}
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Monthly Limit</label>
              <input
                type="number"
                value={costConfig.monthlyMessageLimit}
                onChange={(e) => onSaveCostConfig({ ...costConfig, monthlyMessageLimit: Number(e.target.value) })}
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Monthly Budget (৳)</label>
              <input
                type="number"
                value={costConfig.monthlyBudgetBdt}
                onChange={(e) => onSaveCostConfig({ ...costConfig, monthlyBudgetBdt: Number(e.target.value) })}
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Retention (Days)</label>
              <input
                type="number"
                value={costConfig.retentionDays}
                onChange={(e) => onSaveCostConfig({ ...costConfig, retentionDays: Number(e.target.value) })}
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={costConfig.quietHoursEnabled}
                onChange={(e) => onSaveCostConfig({ ...costConfig, quietHoursEnabled: e.target.checked })}
              />
              Quiet Hours ({costConfig.quietHoursStart}–{costConfig.quietHoursEnd} Asia/Dhaka)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={costConfig.aggregateCustomerActivity}
                onChange={(e) => onSaveCostConfig({ ...costConfig, aggregateCustomerActivity: e.target.checked })}
              />
              Aggregate Customer Activity (Privacy Default)
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

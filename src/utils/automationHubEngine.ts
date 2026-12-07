import {
  AutomationCostConfig,
  BusinessEventRecord,
  CustomerActivityEvent,
  CustomerRecord,
  ExpenseRecord,
  HubAutomationRule,
  HubEventName,
  HubTemplate,
  Lang,
  NotificationDeadLetter,
  NotificationDestination,
  NotificationJob,
  NotificationProviderConfig,
  OrderReceipt,
  OutboxEntry,
  ReportExecutionRecord,
  RiceProduct,
  RuleCondition,
  ScheduledReportConfig,
} from '../types';
import {
  ALLOWED_TEMPLATE_VARIABLES,
  EVENT_REGISTRY,
  redactSensitiveText,
  sanitizeEventPayload,
} from './eventRegistry';
import { PROVIDER_ADAPTERS } from './providerAdapters';

export function getDhakaDateParts(date = new Date()): {
  dateStr: string;
  hour: number;
  minute: number;
  hhmm: string;
} {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  const dateStr = `${get('year')}-${get('month')}-${get('day')}`;
  const hour = Number(get('hour')) % 24;
  const minute = Number(get('minute'));
  return {
    dateStr,
    hour,
    minute,
    hhmm: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  };
}

export function isWithinQuietHours(hhmm: string, start?: string, end?: string): boolean {
  if (!start || !end) return false;
  if (start <= end) {
    return hhmm >= start && hhmm < end;
  }
  return hhmm >= start || hhmm < end;
}

/**
 * Safe allowlisted template renderer (supports {{var}} and {{#if var}}...{{/if}}).
 * Never executes arbitrary code or unrestricted queries.
 */
export function renderHubTemplate(
  templateText: string,
  vars: Record<string, string | number | boolean | undefined>
): string {
  const safeVars: Record<string, string> = {};
  for (const key of ALLOWED_TEMPLATE_VARIABLES) {
    const val = vars[key];
    if (val !== undefined && val !== '') {
      safeVars[key] = redactSensitiveText(String(val).replace(/[<>]/g, ''));
    }
  }

  let output = templateText.replace(
    /\{\{#if\s+([\w.]+)\}\}([\s\S]*?)\{\{\/if\}\}/g,
    (_, key: string, inner: string) => (safeVars[key] ? inner : '')
  );

  output = output.replace(/\{\{([\w.]+)\}\}/g, (_, key: string) => {
    if (!ALLOWED_TEMPLATE_VARIABLES.includes(key)) {
      return `[DISALLOWED_VAR:${key}]`;
    }
    return safeVars[key] ?? '';
  });

  return output.trim();
}

export function evaluateSingleCondition(
  cond: RuleCondition,
  payload: Record<string, string | number | boolean | undefined>
): boolean {
  const raw = payload[cond.field];
  if (raw === undefined) return false;
  const valStr = String(raw).toLowerCase();
  const targetStr = cond.value.toLowerCase();
  const numVal = Number(raw);
  const numTarget = Number(cond.value);

  switch (cond.operator) {
    case 'eq':
      return valStr === targetStr;
    case 'neq':
      return valStr !== targetStr;
    case 'gt':
      return !Number.isNaN(numVal) && !Number.isNaN(numTarget) && numVal > numTarget;
    case 'gte':
      return !Number.isNaN(numVal) && !Number.isNaN(numTarget) && numVal >= numTarget;
    case 'lt':
      return !Number.isNaN(numVal) && !Number.isNaN(numTarget) && numVal < numTarget;
    case 'lte':
      return !Number.isNaN(numVal) && !Number.isNaN(numTarget) && numVal <= numTarget;
    case 'contains':
      return valStr.includes(targetStr);
    case 'in':
      return targetStr
        .split(',')
        .map((s) => s.trim())
        .includes(valStr);
  }
}

export function evaluateRuleConditions(
  rule: HubAutomationRule,
  payload: Record<string, string | number | boolean | undefined>
): boolean {
  if (!rule.conditions.length) return true;
  if (rule.conditionLogic === 'OR') {
    return rule.conditions.some((c) => evaluateSingleCondition(c, payload));
  }
  return rule.conditions.every((c) => evaluateSingleCondition(c, payload));
}

export function createBusinessEventAndOutbox(params: {
  eventName: HubEventName;
  idempotencyKey: string;
  actor: string;
  actorRole?: string;
  sourceModule: string;
  payload: Record<string, string | number | boolean | undefined>;
  existingEvents: BusinessEventRecord[];
  existingOutbox: OutboxEntry[];
}): {
  duplicate: boolean;
  event?: BusinessEventRecord;
  outbox?: OutboxEntry;
  events: BusinessEventRecord[];
  outboxList: OutboxEntry[];
} {
  if (params.existingEvents.some((e) => e.idempotencyKey === params.idempotencyKey)) {
    return {
      duplicate: true,
      events: params.existingEvents,
      outboxList: params.existingOutbox,
    };
  }

  const reg = EVENT_REGISTRY[params.eventName];
  const nowIso = new Date().toISOString();
  const safePayload = sanitizeEventPayload(
    {
      ...params.payload,
      'event.name': params.eventName,
      'event.timestamp': nowIso,
    },
    false
  );

  const event: BusinessEventRecord = {
    id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    eventVersion: reg.version,
    eventName: params.eventName,
    category: reg.category,
    severity: reg.defaultSeverity,
    sensitivity: reg.sensitivity,
    idempotencyKey: params.idempotencyKey,
    actor: params.actor,
    actorRole: params.actorRole,
    sourceModule: params.sourceModule,
    payload: safePayload,
    createdAt: nowIso,
  };

  const outbox: OutboxEntry = {
    id: `obx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    eventId: event.id,
    eventName: params.eventName,
    status: 'pending',
    createdAt: nowIso,
  };

  return {
    duplicate: false,
    event,
    outbox,
    events: [event, ...params.existingEvents].slice(0, 500),
    outboxList: [outbox, ...params.existingOutbox].slice(0, 500),
  };
}

export function processOutboxEventToJobs(params: {
  event: BusinessEventRecord;
  outbox: OutboxEntry;
  lang: Lang;
  rules: HubAutomationRule[];
  destinations: NotificationDestination[];
  templates: HubTemplate[];
  providers: NotificationProviderConfig[];
  existingJobs: NotificationJob[];
  existingDeadLetters: NotificationDeadLetter[];
  costConfig: AutomationCostConfig;
}): {
  jobs: NotificationJob[];
  newJobs: NotificationJob[];
  deadLetters: NotificationDeadLetter[];
  updatedRules: HubAutomationRule[];
  updatedOutbox: OutboxEntry;
} {
  const {
    event,
    outbox,
    lang,
    rules,
    destinations,
    templates,
    providers,
    existingJobs,
    existingDeadLetters,
    costConfig,
  } = params;

  const dhakaNow = getDhakaDateParts();
  const matchingRules = rules.filter((r) => r.enabled && r.triggerEvent === event.eventName);
  const newJobs: NotificationJob[] = [];
  const newDeadLetters: NotificationDeadLetter[] = [];
  const firedRuleIds = new Set<string>();

  const todaySentCount = existingJobs.filter(
    (j) =>
      j.createdAt.startsWith(dhakaNow.dateStr) &&
      (j.status === 'submitted' || j.status === 'delivered')
  ).length;

  for (const rule of matchingRules) {
    // Cooldown check
    if (rule.cooldownMinutes > 0 && rule.lastRunAt) {
      const elapsedMin = (Date.now() - new Date(rule.lastRunAt).getTime()) / 60000;
      if (elapsedMin < rule.cooldownMinutes) continue;
    }

    const evalPayload: Record<string, string | number | boolean | undefined> = {
      ...event.payload,
      'event.severity': event.severity,
      'event.hour_dhaka': dhakaNow.hour,
    };
    if (!evaluateRuleConditions(rule, evalPayload)) continue;

    const tpl = templates.find((t) => t.id === rule.templateId && t.active);
    if (!tpl) continue;

    for (const destId of rule.destinationIds) {
      let dest = destinations.find((d) => d.id === destId);
      if (!dest) continue;

      const jobKey = `${event.idempotencyKey}:${rule.id}:${dest.id}`;
      if (existingJobs.some((j) => j.idempotencyKey === jobKey)) {
        continue; // Idempotent duplicate prevention
      }

      const isGroupDest =
        dest.destinationType === 'whatsapp_group' || dest.destinationType === 'telegram_group';
      const maskedPayload = sanitizeEventPayload(event.payload, isGroupDest);

      const title = renderHubTemplate(lang === 'bn' ? tpl.titleBn : tpl.titleEn, maskedPayload);
      const body = renderHubTemplate(lang === 'bn' ? tpl.bodyBn : tpl.bodyEn, maskedPayload);

      // Quiet hours check (allow critical security/system alerts through)
      const quietActive =
        costConfig.quietHoursEnabled &&
        rule.priority !== 'critical' &&
        (isWithinQuietHours(dhakaNow.hhmm, dest.quietHoursStart, dest.quietHoursEnd) ||
          isWithinQuietHours(dhakaNow.hhmm, costConfig.quietHoursStart, costConfig.quietHoursEnd));

      let provCfg = providers.find((p) => p.id === dest!.provider);
      let adapter = PROVIDER_ADAPTERS[dest.provider];

      // Automatic fallback destination if primary provider is disabled/unconfigured and fallback exists
      if (provCfg && !provCfg.enabled && dest.fallbackDestinationId) {
        const fbDest = destinations.find((d) => d.id === dest!.fallbackDestinationId && d.enabled);
        if (fbDest) {
          dest = fbDest;
          provCfg = providers.find((p) => p.id === fbDest.provider);
          adapter = PROVIDER_ADAPTERS[fbDest.provider];
        }
      }

      const isPaidBlocked =
        Boolean(provCfg?.capabilities.isPaid) && !costConfig.paidProvidersApproved;
      const overDailyLimit = todaySentCount + newJobs.length >= costConfig.dailyMessageLimit;

      const nowIso = new Date().toISOString();
      let status: NotificationJob['status'] = 'pending';
      let lastError: string | undefined;
      let providerMessageId: string | undefined;
      const attemptsList: NotificationJob['attemptHistory'] = [];

      if (!dest.enabled) {
        status = 'skipped';
        lastError = `Destination "${dest.displayName}" is disabled.`;
      } else if (quietActive) {
        status = 'skipped';
        lastError = 'Suppressed by quiet hours policy.';
      } else if (overDailyLimit) {
        status = 'skipped';
        lastError = 'Daily message limit reached.';
      } else if (isPaidBlocked) {
        status = 'skipped';
        lastError = 'Paid provider requires explicit owner approval.';
      } else if (provCfg) {
        const res = adapter.sendMessage(provCfg, {
          destination: dest,
          title,
          body,
          dashboardLink: String(maskedPayload['dashboard.link'] ?? '/admin'),
          approvedTemplateName: tpl.approvedForWhatsApp ? tpl.whatsappTemplateName : undefined,
        });
        status = res.status;
        lastError = res.error;
        providerMessageId = res.providerMessageId;
        attemptsList.push({
          attemptNumber: 1,
          provider: dest.provider,
          status: res.status,
          providerMessageId: res.providerMessageId,
          error: res.error,
          attemptedAt: nowIso,
        });
        if (status === 'failed' && rule.maxRetries > 0) {
          status = 'retry_scheduled';
        }
      }

      const job: NotificationJob = {
        id: `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        outboxId: outbox.id,
        eventId: event.id,
        eventName: event.eventName,
        ruleId: rule.id,
        destinationId: dest.id,
        provider: dest.provider,
        idempotencyKey: jobKey,
        priority: rule.priority,
        status,
        title,
        body,
        dashboardLink: String(maskedPayload['dashboard.link'] ?? '/admin'),
        attempts: attemptsList.length,
        maxRetries: rule.maxRetries,
        nextRetryAt:
          status === 'retry_scheduled'
            ? new Date(Date.now() + 30 * 1000).toISOString()
            : undefined,
        providerMessageId,
        estimatedCostBdt:
          status === 'submitted' || status === 'delivered'
            ? provCfg?.capabilities.estimatedCostPerMsgBdt ?? 0
            : 0,
        lastError,
        attemptHistory: attemptsList,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      newJobs.push(job);
      firedRuleIds.add(rule.id);

      if (status === 'failed' && rule.maxRetries === 0) {
        newDeadLetters.push({
          id: `dlq-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          jobId: job.id,
          eventName: job.eventName,
          destinationId: job.destinationId,
          provider: job.provider,
          payloadSummary: title,
          finalError: lastError ?? 'Delivery failed',
          attempts: job.attempts,
          failedAt: nowIso,
        });
      }
    }
  }

  return {
    jobs: [...newJobs, ...existingJobs].slice(0, 800),
    newJobs,
    deadLetters: [...newDeadLetters, ...existingDeadLetters].slice(0, 300),
    updatedRules: rules.map((r) =>
      firedRuleIds.has(r.id)
        ? { ...r, executionCount: r.executionCount + 1, lastRunAt: new Date().toISOString() }
        : r
    ),
    updatedOutbox: {
      ...outbox,
      status: 'processed',
      processedAt: new Date().toISOString(),
    },
  };
}

export function retryNotificationJob(params: {
  job: NotificationJob;
  destinations: NotificationDestination[];
  providers: NotificationProviderConfig[];
}): {
  updatedJob: NotificationJob;
  deadLetter?: NotificationDeadLetter;
} {
  const { job, destinations, providers } = params;
  if (job.attempts >= job.maxRetries && job.maxRetries > 0 && job.status === 'dead_letter') {
    return { updatedJob: job };
  }
  const dest = destinations.find((d) => d.id === job.destinationId);
  const provCfg = providers.find((p) => p.id === job.provider);
  const adapter = PROVIDER_ADAPTERS[job.provider];
  const nowIso = new Date().toISOString();
  const nextAttempt = job.attempts + 1;

  if (!dest || !provCfg) {
    return {
      updatedJob: {
        ...job,
        status: 'dead_letter',
        attempts: nextAttempt,
        lastError: 'Destination or provider missing',
        updatedAt: nowIso,
      },
    };
  }

  const res = adapter.sendMessage(provCfg, {
    destination: dest,
    title: job.title,
    body: job.body,
    dashboardLink: job.dashboardLink,
  });

  const reachedMax = !res.ok && nextAttempt >= Math.max(1, job.maxRetries);
  const nextStatus: NotificationJob['status'] = res.ok
    ? res.status
    : reachedMax
    ? 'dead_letter'
    : 'retry_scheduled';

  const backoffMs = Math.pow(2, nextAttempt) * 30 * 1000;
  const updatedJob: NotificationJob = {
    ...job,
    status: nextStatus,
    attempts: nextAttempt,
    providerMessageId: res.providerMessageId ?? job.providerMessageId,
    nextRetryAt:
      nextStatus === 'retry_scheduled' ? new Date(Date.now() + backoffMs).toISOString() : undefined,
    lastError: res.error,
    attemptHistory: [
      ...job.attemptHistory,
      {
        attemptNumber: nextAttempt,
        provider: job.provider,
        status: nextStatus,
        providerMessageId: res.providerMessageId,
        error: res.error,
        attemptedAt: nowIso,
      },
    ],
    updatedAt: nowIso,
  };

  const deadLetter: NotificationDeadLetter | undefined =
    nextStatus === 'dead_letter'
      ? {
          id: `dlq-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          jobId: job.id,
          eventName: job.eventName,
          destinationId: job.destinationId,
          provider: job.provider,
          payloadSummary: job.title,
          finalError: res.error ?? 'Max retry attempts exhausted',
          attempts: nextAttempt,
          failedAt: nowIso,
        }
      : undefined;

  return { updatedJob, deadLetter };
}

export function generateScheduledReportExecution(params: {
  report: ScheduledReportConfig;
  orders: OrderReceipt[];
  products: RiceProduct[];
  expenses: ExpenseRecord[];
  customers: CustomerRecord[];
  existingHistory: ReportExecutionRecord[];
  now?: Date;
}): {
  duplicate: boolean;
  execution?: ReportExecutionRecord;
} {
  const { report, orders, products, expenses, customers, existingHistory, now = new Date() } = params;
  const dhaka = getDhakaDateParts(now);
  const runKey =
    report.cadence === 'daily'
      ? `${report.id}:${dhaka.dateStr}`
      : report.cadence === 'weekly'
      ? `${report.id}:${dhaka.dateStr.slice(0, 7)}-W${Math.ceil(Number(dhaka.dateStr.slice(8, 10)) / 7)}`
      : `${report.id}:${dhaka.dateStr.slice(0, 7)}`;

  if (existingHistory.some((h) => h.runKey === runKey)) {
    return { duplicate: true };
  }

  const scopedOrders =
    report.cadence === 'daily'
      ? orders.filter((o) => o.createdAt.startsWith(dhaka.dateStr))
      : report.cadence === 'monthly'
      ? orders.filter((o) => o.createdAt.startsWith(dhaka.dateStr.slice(0, 7)))
      : orders;

  const validOrders = scopedOrders.filter((o) => o.status !== 'cancelled');
  const completedOrders = validOrders.filter((o) => o.status === 'delivered');
  const cancelledOrders = scopedOrders.filter((o) => o.status === 'cancelled');

  const netSales = validOrders.reduce((s, o) => s + o.totalBdt, 0);
  const paymentsCollected = validOrders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((s, o) => s + o.totalBdt, 0);
  const outstandingCod = validOrders
    .filter((o) => o.paymentMethod === 'cod' && o.paymentStatus !== 'paid')
    .reduce((s, o) => s + o.totalBdt, 0);
  const cogs = Math.round(netSales * 0.78);
  const grossProfit = netSales - cogs;
  const approvedExpenses = expenses
    .filter((e) => e.status === 'approved')
    .reduce((s, e) => s + e.amountBdt, 0);
  const operatingProfit = grossProfit - approvedExpenses;
  const lowStockCount = products.filter(
    (p) => Math.max(0, p.stockSacks - (p.reservedSacks ?? 0)) <= (p.lowStockThreshold ?? 10)
  ).length;

  return {
    duplicate: false,
    execution: {
      id: `rep-run-${Date.now()}`,
      reportId: report.id,
      cadence: report.cadence,
      runKey,
      periodLabel: `${report.cadence.toUpperCase()} (${dhaka.dateStr} Asia/Dhaka)`,
      metrics: {
        ordersReceived: scopedOrders.length,
        ordersCompleted: completedOrders.length,
        ordersCancelled: cancelledOrders.length,
        netSalesBdt: netSales,
        paymentsCollectedBdt: paymentsCollected,
        cogsBdt: cogs,
        grossProfitBdt: grossProfit,
        operatingExpensesBdt: approvedExpenses,
        operatingProfitBdt: operatingProfit,
        outstandingCodBdt: outstandingCod,
        customerRegistrations: customers.length,
        lowStockProducts: lowStockCount,
      },
      dashboardLink: '/admin#profit-loss',
      status: 'completed',
      executedAt: now.toISOString(),
    },
  };
}

export function aggregateCustomerActivity(events: CustomerActivityEvent[]) {
  const counts: Record<CustomerActivityEvent['eventName'], number> = {
    'customer.registered': 0,
    'customer.login_succeeded': 0,
    'customer.logout': 0,
    'customer.profile_updated': 0,
    'customer.returned': 0,
    'customer.feedback_submitted': 0,
    'session.started': 0,
    'product.viewed': 0,
    'category.viewed': 0,
    'product.searched': 0,
    'cart.item_added': 0,
    'cart.item_removed': 0,
    'cart.updated': 0,
    'cart.abandoned': 0,
    'checkout.started': 0,
    'checkout.completed': 0,
  };
  const uniqueSessions = new Set<string>();
  const topSearchMap = new Map<string, number>();

  for (const ev of events) {
    counts[ev.eventName] += 1;
    uniqueSessions.add(ev.sessionHash);
    if (ev.searchTerm) {
      const k = ev.searchTerm.trim().toLowerCase();
      topSearchMap.set(k, (topSearchMap.get(k) ?? 0) + 1);
    }
  }

  return {
    totalEvents: events.length,
    uniqueSessions: uniqueSessions.size,
    counts,
    topSearches: Array.from(topSearchMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([term, count]) => ({ term, count })),
  };
}

import {
  AutomationRule,
  AutomationTrigger,
  Lang,
  NotificationEvent,
  NotificationTemplate,
  NotificationUsageConfig,
} from '../types';

function escapeSafeText(val: string): string {
  return val.replace(/[<>]/g, '');
}

export function interpolateTemplate(
  templateText: string,
  vars: Record<string, string | number>
): string {
  return templateText.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const raw = vars[key];
    return raw !== undefined ? escapeSafeText(String(raw)) : `{{${key}}}`;
  });
}

export function buildNotificationEventsForTrigger(params: {
  trigger: AutomationTrigger;
  idempotencyBase: string;
  vars: Record<string, string | number>;
  lang: Lang;
  rules: AutomationRule[];
  templates: NotificationTemplate[];
  existingEvents: NotificationEvent[];
  usageConfig: NotificationUsageConfig;
}): {
  newEvents: NotificationEvent[];
  updatedRules: AutomationRule[];
} {
  const {
    trigger,
    idempotencyBase,
    vars,
    lang,
    rules,
    templates,
    existingEvents,
    usageConfig,
  } = params;

  const activeRules = rules.filter((r) => r.active && r.trigger === trigger);
  const newEvents: NotificationEvent[] = [];
  const firedRuleIds = new Set<string>();

  const todayPrefix = new Date().toISOString().slice(0, 10);
  const sentToday = existingEvents.filter(
    (e) => e.createdAt.startsWith(todayPrefix) && e.status === 'sent'
  ).length;

  for (const rule of activeRules) {
    const idempotencyKey = `${idempotencyBase}:${rule.id}`;
    // Duplicate prevention
    if (existingEvents.some((e) => e.idempotencyKey === idempotencyKey)) {
      continue;
    }

    const tpl = templates.find((t) => t.id === rule.templateId && t.active);
    if (!tpl) continue;

    // Paid channel guard
    if (rule.channel === 'whatsapp' && !usageConfig.paidChannelsEnabled) {
      continue;
    }

    const title = interpolateTemplate(lang === 'bn' ? tpl.titleBn : tpl.titleEn, vars);
    const body = interpolateTemplate(lang === 'bn' ? tpl.bodyBn : tpl.bodyEn, vars);

    const overDailyLimit = sentToday + newEvents.length >= usageConfig.dailyLimit;
    const isExternalUnconfigured =
      (rule.channel === 'telegram' && !usageConfig.telegramEnabled) ||
      (rule.channel === 'whatsapp' && !usageConfig.whatsappEnabled);

    const status: NotificationEvent['status'] = overDailyLimit
      ? 'suppressed'
      : isExternalUnconfigured
      ? 'failed'
      : 'sent';

    newEvents.push({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      idempotencyKey,
      trigger,
      channel: rule.channel,
      recipient: rule.channel === 'telegram' ? usageConfig.telegramChatId || 'admin' : 'admin',
      title,
      body,
      priority: rule.priority,
      read: false,
      status,
      attempts: 1,
      error: isExternalUnconfigured
        ? `${rule.channel} credentials/webhook not configured`
        : overDailyLimit
        ? 'Daily notification limit reached'
        : undefined,
      linkModule: trigger.includes('inventory') ? 'inventory' : 'orders',
      createdAt: new Date().toISOString(),
    });

    firedRuleIds.add(rule.id);
  }

  const updatedRules = rules.map((r) =>
    firedRuleIds.has(r.id)
      ? { ...r, executionCount: r.executionCount + 1, lastRunAt: new Date().toISOString() }
      : r
  );

  return { newEvents, updatedRules };
}

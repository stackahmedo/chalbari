import {
  GatewayErrorClass,
  NotificationDestination,
  WhatsAppAccountRecord,
  WhatsAppGatewayCapabilities,
  WhatsAppGatewayConfig,
  WhatsAppGatewayProviderType,
  WhatsAppWebhookEventRecord,
} from '../types';
import { isValidSafeUrl, sanitizeSvgMarkup } from './websiteSettingsEngine';

export const WHATSAPP_PROVIDER_CAPABILITIES: Record<
  WhatsAppGatewayProviderType,
  WhatsAppGatewayCapabilities
> = {
  meta_cloud_api: {
    provider: 'meta_cloud_api',
    displayName: 'Official Meta WhatsApp Cloud API',
    individualMessaging: true,
    existingGroupMessaging: false,
    apiCreatedGroupMessaging: false,
    groupDiscovery: false,
    qrPairing: false,
    textMessaging: true,
    mediaMessaging: true,
    templateMessaging: true,
    deliveryStatus: true,
    connectionStatus: true,
    webhookSupport: true,
    isUnofficial: false,
    requiresSeparateApproval: true,
    operationalRiskNote: 'Official Meta API; ordinary WhatsApp groups are NOT supported.',
  },
  meta_groups_api: {
    provider: 'meta_groups_api',
    displayName: 'Official WhatsApp Groups API (Eligible OBA)',
    individualMessaging: true,
    existingGroupMessaging: false,
    apiCreatedGroupMessaging: true,
    groupDiscovery: true,
    qrPairing: false,
    textMessaging: true,
    mediaMessaging: true,
    templateMessaging: true,
    deliveryStatus: true,
    connectionStatus: true,
    webhookSupport: true,
    isUnofficial: false,
    requiresSeparateApproval: true,
    operationalRiskNote: 'Requires Official Business Account eligibility; supports API-created groups only.',
  },
  waha_self_hosted: {
    provider: 'waha_self_hosted',
    displayName: 'WAHA-Compatible Self-Hosted Gateway',
    individualMessaging: true,
    existingGroupMessaging: true,
    apiCreatedGroupMessaging: false,
    groupDiscovery: true,
    qrPairing: true,
    textMessaging: true,
    mediaMessaging: true,
    templateMessaging: false,
    deliveryStatus: true,
    connectionStatus: true,
    webhookSupport: true,
    isUnofficial: true,
    requiresSeparateApproval: true,
    operationalRiskNote: 'Unofficial session gateway. Risk of account ban/restriction; requires VPS hosting and explicit owner approval.',
  },
  baileys_custom: {
    provider: 'baileys_custom',
    displayName: 'Baileys Custom Node.js Gateway',
    individualMessaging: true,
    existingGroupMessaging: true,
    apiCreatedGroupMessaging: false,
    groupDiscovery: true,
    qrPairing: true,
    textMessaging: true,
    mediaMessaging: true,
    templateMessaging: false,
    deliveryStatus: true,
    connectionStatus: true,
    webhookSupport: true,
    isUnofficial: true,
    requiresSeparateApproval: true,
    operationalRiskNote: 'Unofficial WebSocket session. Must run on persistent Node.js server (never serverless); carries platform restriction risk.',
  },
  whatsapp_web_js: {
    provider: 'whatsapp_web_js',
    displayName: 'whatsapp-web.js Gateway',
    individualMessaging: true,
    existingGroupMessaging: true,
    apiCreatedGroupMessaging: false,
    groupDiscovery: true,
    qrPairing: true,
    textMessaging: true,
    mediaMessaging: true,
    templateMessaging: false,
    deliveryStatus: true,
    connectionStatus: true,
    webhookSupport: true,
    isUnofficial: true,
    requiresSeparateApproval: true,
    operationalRiskNote: 'Unofficial headless Chromium session. High RAM footprint & account risk; requires explicit owner approval.',
  },
  external_gateway: {
    provider: 'external_gateway',
    displayName: 'Custom External REST Gateway',
    individualMessaging: true,
    existingGroupMessaging: true,
    apiCreatedGroupMessaging: false,
    groupDiscovery: false,
    qrPairing: false,
    textMessaging: true,
    mediaMessaging: true,
    templateMessaging: false,
    deliveryStatus: true,
    connectionStatus: true,
    webhookSupport: true,
    isUnofficial: false,
    requiresSeparateApproval: true,
    operationalRiskNote: 'External provider contract; requires signed webhook & bearer auth validation.',
  },
  local_dev_test: {
    provider: 'local_dev_test',
    displayName: 'Local Development Test Adapter (Synthetic)',
    individualMessaging: true,
    existingGroupMessaging: true,
    apiCreatedGroupMessaging: false,
    groupDiscovery: true,
    qrPairing: false,
    textMessaging: true,
    mediaMessaging: false,
    templateMessaging: true,
    deliveryStatus: true,
    connectionStatus: true,
    webhookSupport: false,
    isUnofficial: false,
    requiresSeparateApproval: false,
    operationalRiskNote: 'Safe synthetic adapter for local development & dry runs. Never sends real WhatsApp messages.',
  },
};

export function validateGatewayUrl(
  url: string,
  provider: WhatsAppGatewayProviderType
): { valid: boolean; reason?: string } {
  if (provider === 'local_dev_test') return { valid: true };
  if (!isValidSafeUrl(url)) {
    return { valid: false, reason: 'Invalid gateway URL scheme.' };
  }
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    // SSRF guard: block link-local metadata & loopback in production external URLs
    if (
      host === '169.254.169.254' ||
      host.startsWith('127.') ||
      host === 'localhost' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.')
    ) {
      return {
        valid: false,
        reason: 'SSRF protection: private/loopback gateway URLs are blocked outside local dev.',
      };
    }
    return { valid: true };
  } catch {
    return { valid: false, reason: 'Malformed gateway URL.' };
  }
}

export function classifyGatewayError(errorMessage: string): {
  errorClass: GatewayErrorClass;
  shouldRetry: boolean;
  pauseAccount: boolean;
} {
  const msg = errorMessage.toLowerCase();
  if (/timeout|econnreset|network|etimedout/.test(msg)) {
    return { errorClass: 'temporary_network', shouldRetry: true, pauseAccount: false };
  }
  if (/503|unavailable|gateway down/.test(msg)) {
    return { errorClass: 'provider_unavailable', shouldRetry: true, pauseAccount: false };
  }
  if (/429|rate limit|too many/.test(msg)) {
    return { errorClass: 'rate_limited', shouldRetry: true, pauseAccount: false };
  }
  if (/401|403|auth|invalid token|unauthorized/.test(msg)) {
    return { errorClass: 'auth_failure', shouldRetry: false, pauseAccount: true };
  }
  if (/expired session|qr/.test(msg)) {
    return { errorClass: 'expired_session', shouldRetry: false, pauseAccount: true };
  }
  if (/invalid destination|not found|404/.test(msg)) {
    return { errorClass: 'invalid_destination', shouldRetry: false, pauseAccount: false };
  }
  if (/template/.test(msg)) {
    return { errorClass: 'rejected_template', shouldRetry: false, pauseAccount: false };
  }
  if (/restricted|banned|blocked/.test(msg)) {
    return { errorClass: 'account_restriction', shouldRetry: false, pauseAccount: true };
  }
  if (/unknown/.test(msg)) {
    return { errorClass: 'unknown_outcome', shouldRetry: false, pauseAccount: false };
  }
  return { errorClass: 'unsupported_message_type', shouldRetry: false, pauseAccount: false };
}

export function deduplicatePhysicalGroupDeliveries(
  destinations: NotificationDestination[]
): NotificationDestination[] {
  const seenPhysicalIds = new Set<string>();
  const unique: NotificationDestination[] = [];
  for (const d of destinations) {
    if (!d.enabled) continue;
    const physKey = `${d.provider}:${d.externalIdentifier.trim() || d.id}`;
    if (seenPhysicalIds.has(physKey)) continue;
    seenPhysicalIds.add(physKey);
    unique.push(d);
  }
  return unique;
}

export function validateGatewayWebhook(params: {
  webhookEventId: string;
  providedSignature: string;
  expectedSignature: string;
  timestampMs: number;
  existingWebhooks: WhatsAppWebhookEventRecord[];
  nowMs?: number;
}): { ok: boolean; reason?: string } {
  const {
    webhookEventId,
    providedSignature,
    expectedSignature,
    timestampMs,
    existingWebhooks,
    nowMs = Date.now(),
  } = params;

  if (!providedSignature || providedSignature !== expectedSignature) {
    return { ok: false, reason: 'Invalid webhook signature.' };
  }
  if (Math.abs(nowMs - timestampMs) > 5 * 60 * 1000) {
    return { ok: false, reason: 'Stale webhook timestamp (replay protection).' };
  }
  if (existingWebhooks.some((w) => w.webhookEventId === webhookEventId)) {
    return { ok: false, reason: 'Duplicate webhook event suppressed.' };
  }
  return { ok: true };
}

export function runGatewayTestDispatch(params: {
  config: WhatsAppGatewayConfig;
  account: WhatsAppAccountRecord;
  destination: NotificationDestination;
  renderedMessage: string;
  dryRun: boolean;
  ownerConfirmedRealSend: boolean;
}): {
  ok: boolean;
  simulated: boolean;
  status: 'dry_run_preview' | 'synthetic_sent' | 'blocked';
  message: string;
} {
  const { config, account, destination, renderedMessage, dryRun, ownerConfirmedRealSend } = params;
  const caps = WHATSAPP_PROVIDER_CAPABILITIES[config.provider];

  if (dryRun) {
    return {
      ok: true,
      simulated: true,
      status: 'dry_run_preview',
      message: `[DRY RUN — NO SEND] Target: ${destination.displayName} (${config.provider}) | Body: "${renderedMessage.slice(0, 120)}"`,
    };
  }

  if (!config.enabled || config.emergencyPause) {
    return {
      ok: false,
      simulated: false,
      status: 'blocked',
      message: 'WhatsApp Gateway is disabled or emergency-paused.',
    };
  }

  if (caps.isUnofficial && !config.unofficialApprovalConfirmed) {
    return {
      ok: false,
      simulated: false,
      status: 'blocked',
      message: 'Unofficial WhatsApp provider requires separate owner approval.',
    };
  }

  if (!account.enabled) {
    return {
      ok: false,
      simulated: false,
      status: 'blocked',
      message: `Account "${account.displayName}" is disabled.`,
    };
  }

  if (account.sentTodayCount >= account.dailyMessageLimit) {
    return {
      ok: false,
      simulated: false,
      status: 'blocked',
      message: 'Account daily message limit reached.',
    };
  }

  if (config.provider === 'local_dev_test') {
    return {
      ok: true,
      simulated: true,
      status: 'synthetic_sent',
      message: `[SYNTHETIC LOCAL ADAPTER] Logged test dispatch to "${destination.displayName}" (${sanitizeSvgMarkup(renderedMessage).slice(0, 80)}...)`,
    };
  }

  if (!ownerConfirmedRealSend) {
    return {
      ok: false,
      simulated: false,
      status: 'blocked',
      message: 'Explicit owner confirmation is required before sending real WhatsApp messages.',
    };
  }

  if (!destination.externalIdentifier.trim()) {
    return {
      ok: false,
      simulated: false,
      status: 'blocked',
      message: 'Destination has no configured group/recipient identifier.',
    };
  }

  return {
    ok: true,
    simulated: false,
    status: 'synthetic_sent',
    message: 'Preflight passed; real HTTP send delegates to server-side gateway worker.',
  };
}

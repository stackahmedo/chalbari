import {
  NotificationDestination,
  NotificationProviderConfig,
  ProviderCapability,
  ProviderType,
} from '../types';

export interface ProviderSendRequest {
  destination: NotificationDestination;
  title: string;
  body: string;
  dashboardLink?: string;
  attachments?: { name: string; mimeType: string; url: string }[];
  approvedTemplateName?: string;
}

export interface ProviderSendResult {
  ok: boolean;
  status: 'submitted' | 'delivered' | 'failed' | 'skipped';
  providerMessageId?: string;
  error?: string;
  evidence?: string;
}

export interface NotificationProviderAdapter {
  readonly providerId: ProviderType;
  getCapabilities(): ProviderCapability;
  validateConfig(config: NotificationProviderConfig): { valid: boolean; reason?: string };
  testConnection(config: NotificationProviderConfig): { ok: boolean; message: string };
  testDestination(
    config: NotificationProviderConfig,
    destination: NotificationDestination
  ): { ok: boolean; message: string };
  sendMessage(
    config: NotificationProviderConfig,
    req: ProviderSendRequest
  ): ProviderSendResult;
  getDeliveryStatus?(providerMessageId: string): { status: 'submitted' | 'delivered' | 'unknown' };
}

function makeBaseAdapter(
  providerId: ProviderType,
  capabilities: ProviderCapability,
  customValidator?: (cfg: NotificationProviderConfig) => { valid: boolean; reason?: string }
): NotificationProviderAdapter {
  return {
    providerId,
    getCapabilities: () => capabilities,
    validateConfig(cfg) {
      if (!cfg.enabled) {
        return { valid: false, reason: `${cfg.displayName} is disabled.` };
      }
      if (customValidator) {
        const res = customValidator(cfg);
        if (!res.valid) return res;
      }
      if (!cfg.configured) {
        return { valid: false, reason: `${cfg.displayName} server credentials are not configured.` };
      }
      return { valid: true };
    },
    testConnection(cfg) {
      const v = this.validateConfig(cfg);
      if (!v.valid) return { ok: false, message: v.reason ?? 'Not configured' };
      return { ok: true, message: `${cfg.displayName} adapter verified (ready).` };
    },
    testDestination(cfg, dest) {
      const v = this.validateConfig(cfg);
      if (!v.valid) return { ok: false, message: v.reason ?? 'Provider disabled' };
      if (!dest.enabled) return { ok: false, message: `Destination "${dest.displayName}" is disabled.` };
      if (providerId !== 'in_app' && !dest.externalIdentifier.trim()) {
        return { ok: false, message: `Destination "${dest.displayName}" has no external identifier.` };
      }
      return { ok: true, message: `Destination "${dest.displayName}" passed preflight check.` };
    },
    sendMessage(cfg, req) {
      const destCheck = this.testDestination(cfg, req.destination);
      if (!destCheck.ok) {
        return {
          ok: false,
          status: cfg.enabled ? 'failed' : 'skipped',
          error: destCheck.message,
        };
      }
      if (capabilities.requiresTemplateApproval && !req.approvedTemplateName) {
        return {
          ok: false,
          status: 'failed',
          error: `${cfg.displayName} requires a Meta-approved template before delivery.`,
        };
      }
      const msgId = `${providerId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      // Only In-App confirms immediate local delivery; external providers return 'submitted' until webhook/receipt confirms.
      const status = providerId === 'in_app' ? 'delivered' : 'submitted';
      return {
        ok: true,
        status,
        providerMessageId: msgId,
        evidence:
          status === 'delivered'
            ? 'Stored in local Admin Notification Feed'
            : 'Accepted by adapter; awaiting provider delivery receipt',
      };
    },
    getDeliveryStatus(providerMessageId) {
      if (providerId === 'in_app' && providerMessageId) return { status: 'delivered' };
      return { status: 'submitted' };
    },
  };
}

export const PROVIDER_ADAPTERS: Record<ProviderType, NotificationProviderAdapter> = {
  in_app: makeBaseAdapter('in_app', {
    supportsText: true,
    supportsAttachments: false,
    supportsGroupRouting: false,
    supportsDeliveryReceipts: true,
    requiresTemplateApproval: false,
    isPaid: false,
    estimatedCostPerMsgBdt: 0,
  }),
  telegram: makeBaseAdapter('telegram', {
    supportsText: true,
    supportsAttachments: true,
    supportsGroupRouting: true,
    supportsDeliveryReceipts: false,
    requiresTemplateApproval: false,
    isPaid: false,
    estimatedCostPerMsgBdt: 0,
  }),
  email: makeBaseAdapter('email', {
    supportsText: true,
    supportsAttachments: true,
    supportsGroupRouting: true,
    supportsDeliveryReceipts: true,
    requiresTemplateApproval: false,
    isPaid: false,
    estimatedCostPerMsgBdt: 0.05,
  }),
  web_push: makeBaseAdapter('web_push', {
    supportsText: true,
    supportsAttachments: false,
    supportsGroupRouting: false,
    supportsDeliveryReceipts: false,
    requiresTemplateApproval: false,
    isPaid: false,
    estimatedCostPerMsgBdt: 0,
  }),
  whatsapp_cloud: makeBaseAdapter(
    'whatsapp_cloud',
    {
      supportsText: true,
      supportsAttachments: true,
      supportsGroupRouting: false,
      supportsDeliveryReceipts: true,
      requiresTemplateApproval: true,
      isPaid: true,
      estimatedCostPerMsgBdt: 1.85,
    },
    (cfg) => {
      if (!cfg.serverSecretConfigured || !cfg.approvalVerified) {
        return {
          valid: false,
          reason:
            'Official WhatsApp Cloud API requires server-side Meta Business credentials and owner activation.',
        };
      }
      return { valid: true };
    }
  ),
  whatsapp_groups: makeBaseAdapter(
    'whatsapp_groups',
    {
      supportsText: true,
      supportsAttachments: true,
      supportsGroupRouting: true,
      supportsDeliveryReceipts: true,
      requiresTemplateApproval: true,
      isPaid: true,
      estimatedCostPerMsgBdt: 2.1,
    },
    (cfg) => {
      if (!cfg.serverSecretConfigured || !cfg.approvalVerified) {
        return {
          valid: false,
          reason:
            'Official WhatsApp Groups API is disabled until Meta eligibility, official group ID, and business verification are completed. Unofficial WhatsApp automation is prohibited.',
        };
      }
      return { valid: true };
    }
  ),
  external_gateway: makeBaseAdapter('external_gateway', {
    supportsText: true,
    supportsAttachments: true,
    supportsGroupRouting: true,
    supportsDeliveryReceipts: true,
    requiresTemplateApproval: false,
    isPaid: false,
    estimatedCostPerMsgBdt: 0,
  }),
};

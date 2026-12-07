import {
  WhatsAppAccountRecord,
  WhatsAppGatewayConfig,
  WhatsAppGroupRecord,
} from '../types';

export const DEFAULT_WHATSAPP_GATEWAY_CONFIG: WhatsAppGatewayConfig = {
  provider: 'local_dev_test',
  enabled: false,
  unofficialApprovalConfirmed: false,
  gatewayBaseUrl: '',
  sessionId: 'chalbari-internal-1',
  requestTimeoutMs: 10000,
  healthCheckIntervalSec: 60,
  webhookEndpointPath: '/api/webhooks/whatsapp-gateway',
  connectionState: 'disabled',
  dailyBudgetBdt: 0,
  monthlyBudgetBdt: 0,
  gatewayHostingMonthlyBdt: 0,
  emergencyPause: false,
  fallbackDestinationId: 'dest-orders',
};

export const DEFAULT_WHATSAPP_ACCOUNTS: WhatsAppAccountRecord[] = [
  {
    id: 'acc-wa-internal-1',
    displayName: 'Chal Bari Internal Ops Account',
    provider: 'local_dev_test',
    maskedPhone: '+88013****685',
    sessionRef: 'sess-internal-disabled',
    purpose: 'internal_notifications',
    connectionStatus: 'disabled',
    allowedDestinationIds: [
      'dest-orders',
      'dest-delivery',
      'dest-finance',
      'dest-daily-reports',
      'dest-security',
      'dest-inventory',
      'dest-wholesale',
      'dest-system',
      'dest-management',
    ],
    dailyMessageLimit: 300,
    monthlyMessageLimit: 5000,
    sentTodayCount: 0,
    enabled: false,
  },
];

export const DEFAULT_WHATSAPP_GROUPS: WhatsAppGroupRecord[] = [];

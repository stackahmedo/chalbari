import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  Play,
  Power,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  Lang,
  NotificationDestination,
  WhatsAppAccountRecord,
  WhatsAppGatewayConfig,
  WhatsAppGatewayProviderType,
  WhatsAppGroupRecord,
} from '../../types';
import {
  runGatewayTestDispatch,
  validateGatewayUrl,
  WHATSAPP_PROVIDER_CAPABILITIES,
} from '../../utils/whatsappGatewayEngine';
import { StatusBadge } from './AdminUi';

interface WhatsAppGatewayModuleProps {
  lang: Lang;
  config: WhatsAppGatewayConfig;
  accounts: WhatsAppAccountRecord[];
  groups: WhatsAppGroupRecord[];
  destinations: NotificationDestination[];
  onSaveConfig: (cfg: WhatsAppGatewayConfig) => void;
  onSaveAccount: (acc: WhatsAppAccountRecord) => void;
}

export function WhatsAppGatewayModule({
  config,
  accounts,
  groups,
  destinations,
  onSaveConfig,
  onSaveAccount,
}: WhatsAppGatewayModuleProps) {
  const [subTab, setSubTab] = useState<'overview' | 'accounts' | 'groups' | 'test-center' | 'checklist'>('overview');
  const [notice, setNotice] = useState<string | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);

  // Test Center state
  const [testDestId, setTestDestId] = useState(destinations[0]?.id ?? 'dest-orders');
  const [testMessage, setTestMessage] = useState(
    '🛒 NEW ORDER (SYNTHETIC TEST)\nOrder: CB-TEST-101 · Total: ৳1,950 · Saidpur Pourashava'
  );
  const [confirmRealTest, setConfirmRealTest] = useState(false);

  const activeCaps = WHATSAPP_PROVIDER_CAPABILITIES[config.provider];
  const primaryAcc = accounts[0];

  const handleRunTest = (dryRun: boolean) => {
    const dest = destinations.find((d) => d.id === testDestId) ?? destinations[0];
    if (!dest || !primaryAcc) return;
    const res = runGatewayTestDispatch({
      config,
      account: primaryAcc,
      destination: dest,
      renderedMessage: testMessage,
      dryRun,
      ownerConfirmedRealSend: confirmRealTest,
    });
    setNotice(res.message);
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Top Status Banner */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#25D366]" />
          <span className="font-semibold text-sm">WhatsApp Gateway (Development / Pre-Activation)</span>
          <StatusBadge tone={config.enabled && !config.emergencyPause ? 'green' : 'amber'}>
            {config.enabled && !config.emergencyPause ? `Active (${config.provider})` : 'Safely Disabled'}
          </StatusBadge>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onSaveConfig({
                ...config,
                emergencyPause: !config.emergencyPause,
              })
            }
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border cursor-pointer ${
              config.emergencyPause ? 'bg-red-50 border-red-200 text-[#D93025]' : 'border-[var(--adm-border)]'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            {config.emergencyPause ? 'Emergency Paused' : 'Emergency Pause'}
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-2 flex flex-wrap gap-1">
        {(
          [
            { id: 'overview', label: 'Overview & Capabilities' },
            { id: 'accounts', label: 'Accounts & Connection' },
            { id: 'groups', label: 'Group Directory & Destinations' },
            { id: 'test-center', label: 'Test Message Center' },
            { id: 'checklist', label: 'Real Activation Checklist' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-2.5 py-1.5 rounded-lg font-medium cursor-pointer ${
              subTab === t.id
                ? 'bg-[#E6F4EA] text-[#137333] font-semibold'
                : 'text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="bg-[#E6F4EA] border border-[#188038]/30 text-[#137333] px-3 py-2 rounded-lg flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}
      {urlError && (
        <div className="bg-red-50 border border-red-200 text-[#D93025] px-3 py-2 rounded-lg">
          {urlError}
        </div>
      )}

      {/* 1. OVERVIEW & PROVIDER CAPABILITY MATRIX */}
      {subTab === 'overview' && (
        <div className="space-y-4">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold">Provider-Independent Adapter Selection</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Active Provider Adapter</label>
                <select
                  value={config.provider}
                  onChange={(e) =>
                    onSaveConfig({
                      ...config,
                      provider: e.target.value as WhatsAppGatewayProviderType,
                      enabled: false,
                      connectionState: 'disabled',
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                >
                  {Object.values(WHATSAPP_PROVIDER_CAPABILITIES).map((c) => (
                    <option key={c.provider} value={c.provider}>
                      {c.displayName} {c.isUnofficial ? '(Unofficial — Risk Warning)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Gateway Base URL (Server-Side)</label>
                <input
                  value={config.gatewayBaseUrl}
                  onChange={(e) => {
                    const val = e.target.value;
                    const chk = validateGatewayUrl(val, config.provider);
                    setUrlError(chk.valid ? null : chk.reason ?? 'Invalid URL');
                    onSaveConfig({ ...config, gatewayBaseUrl: val });
                  }}
                  placeholder="https://wa-gateway.internal.example (never localhost in prod)"
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                />
              </div>
            </div>

            {activeCaps.isUnofficial && (
              <div className="p-2.5 rounded bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Unofficial Session Provider Selected</p>
                  <p>{activeCaps.operationalRiskNote}</p>
                </div>
              </div>
            )}

            <div className="overflow-x-auto pt-2">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--adm-border)] text-[11px] text-[var(--adm-text-muted)]">
                    <th className="py-1.5">Provider</th>
                    <th className="py-1.5">1:1</th>
                    <th className="py-1.5">Existing Groups</th>
                    <th className="py-1.5">API Groups</th>
                    <th className="py-1.5">QR Pairing</th>
                    <th className="py-1.5">Official</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--adm-border)]">
                  {Object.values(WHATSAPP_PROVIDER_CAPABILITIES).map((c) => (
                    <tr key={c.provider}>
                      <td className="py-1.5 font-medium">{c.displayName}</td>
                      <td className="py-1.5">{c.individualMessaging ? 'Yes' : 'No'}</td>
                      <td className="py-1.5">{c.existingGroupMessaging ? 'Yes' : 'No'}</td>
                      <td className="py-1.5">{c.apiCreatedGroupMessaging ? 'Yes' : 'No'}</td>
                      <td className="py-1.5">{c.qrPairing ? 'Yes' : 'No'}</td>
                      <td className="py-1.5">
                        <StatusBadge tone={c.isUnofficial ? 'amber' : 'green'}>
                          {c.isUnofficial ? 'Unofficial' : 'Official / Safe'}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. ACCOUNTS & CONNECTION */}
      {subTab === 'accounts' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <h3 className="text-sm font-semibold">Connected WhatsApp Accounts</h3>
          {accounts.map((acc) => (
            <div key={acc.id} className="p-3 rounded border border-[var(--adm-border)] flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold">{acc.displayName} ({acc.maskedPhone})</p>
                <p className="text-[11px] text-[var(--adm-text-muted)]">
                  Purpose: {acc.purpose} · Provider: {acc.provider} · Limit: {acc.sentTodayCount}/{acc.dailyMessageLimit} today
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge tone={acc.connectionStatus === 'connected' ? 'green' : 'amber'}>
                  {acc.connectionStatus}
                </StatusBadge>
                {activeCaps.qrPairing && (
                  <button
                    type="button"
                    onClick={() =>
                      setNotice(
                        'QR pairing is gated behind explicit owner approval & active self-hosted gateway service.'
                      )
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" /> QR Readiness
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onSaveAccount({
                      ...acc,
                      enabled: !acc.enabled,
                      connectionStatus: !acc.enabled ? 'not_configured' : 'disabled',
                    })
                  }
                  className="px-2.5 py-1 rounded border cursor-pointer"
                >
                  {acc.enabled ? 'Disable' : 'Enable (Dev)'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. GROUP DIRECTORY */}
      {subTab === 'groups' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Group Directory & Destination Mapping ({destinations.length} destinations)</h3>
            <button
              type="button"
              onClick={() =>
                setNotice(
                  activeCaps.groupDiscovery
                    ? 'Group discovery requires an active connected WhatsApp session. No participant scraping or auto-join is performed.'
                    : `${activeCaps.displayName} does not support group discovery.`
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Sync Groups
            </button>
          </div>
          {groups.length === 0 && (
            <p className="text-[11px] text-[var(--adm-text-muted)]">
              No live WhatsApp groups synced (gateway disabled by default; group IDs are never hardcoded). Configure destination mappings in Automation Center → Destinations.
            </p>
          )}
        </div>
      )}

      {/* 4. TEST MESSAGE CENTER */}
      {subTab === 'test-center' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <h3 className="text-sm font-semibold">Controlled Test Message Center (Synthetic Data)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={testDestId}
              onChange={(e) => setTestDestId(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
            >
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.segment}: {d.displayName} ({d.provider})
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmRealTest}
                onChange={(e) => setConfirmRealTest(e.target.checked)}
              />
              Owner confirms test send (still blocked while gateway is disabled)
            </label>
          </div>
          <textarea
            rows={3}
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] font-mono"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleRunTest(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[var(--adm-border)] font-semibold cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" /> Dry Run (No Send)
            </button>
            <button
              type="button"
              onClick={() => handleRunTest(false)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#188038] text-white font-semibold cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Run Controlled Test
            </button>
          </div>
        </div>
      )}

      {/* 5. REAL ACCOUNT ACTIVATION CHECKLIST */}
      {subTab === 'checklist' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-[#188038]" /> Real Account Activation Checklist (Owner Gate)
          </h3>
          {[
            'Decide Official Meta Cloud API (1:1 / eligible OBA Groups) vs Self-Hosted VPS Gateway (unofficial risk acknowledged)',
            'Provision server-only secrets (WHATSAPP_GATEWAY_API_KEY, WHATSAPP_WEBHOOK_SECRET, WHATSAPP_SESSION_ENCRYPTION_KEY)',
            'Verify dedicated persistent storage & health check endpoint (never short-lived serverless for WebSocket sessions)',
            'Confirm approved internal group allowlist IDs (Orders, Delivery, Finance, Security, Management)',
            'Verify fallback channel (In-App / Telegram / Email) and daily message/spending limits',
          ].map((item) => (
            <div key={item} className="flex items-start gap-2 text-[11px] text-[var(--adm-text-muted)]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#188038] shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

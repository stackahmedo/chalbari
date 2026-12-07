import { useState } from 'react';
import { MessageSquare, Phone, Send, X } from 'lucide-react';
import { AppRoute, Lang, PublicWebsiteSettings, SupportWidgetConfig } from '../types';
import { buildWhatsAppContactUrl, getShopOpenStatusDhaka } from '../utils/websiteSettingsEngine';

interface SupportWidgetProps {
  lang: Lang;
  config: SupportWidgetConfig;
  publicSettings: PublicWebsiteSettings;
  onStartLiveChat: (visitorName: string, text: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function SupportWidget({
  lang,
  config,
  publicSettings,
  onStartLiveChat,
  onNavigate,
}: SupportWidgetProps) {
  const [open, setOpen] = useState(false);
  const [chatMode, setChatMode] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  if (!config.enabled) return null;

  const dhakaStatus = getShopOpenStatusDhaka({
    businessHours: publicSettings.businessHours,
    general: { operationMode: publicSettings.operationMode } as never,
  });
  const waUrl = buildWhatsAppContactUrl(publicSettings.whatsappContact, lang);

  return (
    <div
      className={`fixed bottom-4 z-30 ${
        config.position === 'bottom-left' ? 'left-4' : 'right-4'
      }`}
    >
      {open ? (
        <div className="w-72 sm:w-80 bg-white border border-[#CCE5D4] rounded-xl shadow-lg overflow-hidden text-xs">
          <div
            className="px-4 py-3 text-white flex items-center justify-between"
            style={{ backgroundColor: config.brandColor }}
          >
            <div>
              <p className="font-semibold text-sm">
                {lang === 'bn' ? 'চাল বাড়ি সহায়তা' : 'Chal Bari Support'}
              </p>
              <p className="text-[11px] opacity-90">
                {lang === 'bn' ? dhakaStatus.labelBn : dhakaStatus.labelEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded hover:bg-white/15 cursor-pointer"
              aria-label="Close support widget"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-2.5">
            <p className="text-[#4A6355]">
              {dhakaStatus.isOpen
                ? lang === 'bn'
                  ? config.welcomeBn
                  : config.welcomeEn
                : lang === 'bn'
                ? config.offlineBn
                : config.offlineEn}
            </p>

            {!chatMode ? (
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onNavigate({ page: 'support' });
                  }}
                  className="w-full py-2 px-3 rounded-lg bg-[#188038] text-white font-semibold cursor-pointer text-left"
                >
                  {lang === 'bn' ? 'সাপোর্ট টিকিট খুলুন' : 'Create / View Support Ticket'}
                </button>
                <button
                  type="button"
                  onClick={() => setChatMode(true)}
                  className="w-full py-2 px-3 rounded-lg border border-[#CCE5D4] font-medium cursor-pointer text-left hover:bg-[#F3FAF5]"
                >
                  {dhakaStatus.isOpen
                    ? lang === 'bn'
                      ? 'লাইভ চ্যাট শুরু করুন'
                      : 'Start Live Chat'
                    : lang === 'bn'
                    ? 'অফলাইন বার্তা পাঠান'
                    : 'Leave Offline Message'}
                </button>
                {config.showTrackShortcut && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onNavigate({ page: 'track' });
                    }}
                    className="w-full py-1.5 px-3 rounded-lg border border-[#CCE5D4] cursor-pointer text-left hover:bg-[#F3FAF5]"
                  >
                    {lang === 'bn' ? 'অর্ডার ট্র্যাক করুন' : 'Track My Order'}
                  </button>
                )}
                {config.showWhatsAppButton && waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block py-1.5 px-3 rounded-lg border border-[#CCE5D4] text-[#188038] font-medium hover:bg-[#F3FAF5]"
                  >
                    WhatsApp ({publicSettings.contact.primaryPhone})
                  </a>
                )}
                {config.showCallButton && (
                  <a
                    href={`tel:${publicSettings.contact.primaryPhone.replace(/\D/g, '')}`}
                    className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg border border-[#CCE5D4] text-[#12261B] hover:bg-[#F3FAF5]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#188038]" />
                    {publicSettings.contact.primaryPhone}
                  </a>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder={lang === 'bn' ? 'আপনার নাম' : 'Your name'}
                  className="w-full px-2.5 py-1.5 rounded border border-[#CCE5D4]"
                />
                <textarea
                  rows={2}
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder={lang === 'bn' ? 'আপনার প্রশ্ন লিখুন...' : 'Type your message...'}
                  className="w-full px-2.5 py-1.5 rounded border border-[#CCE5D4]"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!chatMessage.trim()) return;
                      onStartLiveChat(visitorName.trim() || 'Storefront Visitor', chatMessage.trim());
                      setChatMessage('');
                      setSentNotice(true);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded bg-[#188038] text-white font-semibold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                  <button
                    type="button"
                    onClick={() => setChatMode(false)}
                    className="px-2.5 py-1.5 rounded border border-[#CCE5D4] cursor-pointer"
                  >
                    Back
                  </button>
                </div>
                {sentNotice && (
                  <p className="text-[11px] text-[#188038]">
                    Message sent to Chal Bari Support desk!
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full text-white text-xs font-semibold shadow-md cursor-pointer"
          style={{ backgroundColor: config.brandColor }}
        >
          <MessageSquare className="w-4 h-4" />
          {lang === 'bn' ? 'সহায়তা' : 'Support'}
        </button>
      )}
    </div>
  );
}

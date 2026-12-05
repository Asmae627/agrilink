import React from 'react';
import { Bell, MessageCircle, MessageSquare, X } from 'lucide-react';
import { COPY } from '../i18n/translations';
import { useAgriLink } from '../store/AgriLinkContext';

export const NotificationJournalModal: React.FC = () => {
  const {
    lang,
    notifications,
    isNotificationDrawerOpen,
    setNotificationDrawerOpen,
  } = useAgriLink();

  const t = COPY[lang];

  if (!isNotificationDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-s border-slate-200">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#1F7A7A]" />
            <h2 className="text-lg font-extrabold text-[#0F1B3D]">{t.notifications.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => setNotificationDrawerOpen(false)}
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 flex items-center justify-center cursor-pointer"
            aria-label={t.notifications.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {notifications.length === 0 ? (
            <p className="text-slate-500 text-center py-8">{t.notifications.empty}</p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className="rounded-2xl border border-slate-200 bg-[#FAFBF9] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5 text-[#1F7A7A]">
                    {n.channel === 'WhatsApp' ? (
                      <MessageCircle className="w-4 h-4" />
                    ) : (
                      <MessageSquare className="w-4 h-4" />
                    )}
                    <span>
                      {n.channel} · {n.recipientRole} ({n.recipientLabel})
                    </span>
                  </span>
                  <span className="font-mono-num text-slate-400">{n.timestamp}</span>
                </div>
                <p className="text-sm font-medium text-[#0F1B3D] leading-relaxed">
                  {lang === 'ar' ? n.messageAr : n.messageFr}
                </p>
                {n.orderRef && (
                  <div className="text-xs font-mono-num text-slate-500">{n.orderRef}</div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Bell, Globe, Play, ShieldCheck } from 'lucide-react';
import { COPY } from '../i18n/translations';
import { useAgriLink } from '../store/AgriLinkContext';

export const Header: React.FC = () => {
  const {
    lang,
    setLang,
    activeRole,
    setActiveRole,
    notifications,
    setNotificationDrawerOpen,
    setGuidedDemoOpen,
  } = useAgriLink();

  const t = COPY[lang];

  return (
    <div className="sticky top-0 z-40">
      {/* Fixed/sticky prototype disclaimer strip */}
      <div className="bg-[#0F1B3D] text-white text-xs sm:text-sm py-1.5 px-4 text-center font-medium tracking-wide">
        {t.prototypeBanner}
      </div>

      {/* Clean 3-zone top bar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Logo & Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveRole('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2F6B1F] rounded-lg"
          >
            <img
              src="/assets/aistudio/Gemini_Generated_Image_w2p8h1w2p8h1w2p8_3fec4851.jpg"
              alt="AgriLink"
              referrerPolicy="no-referrer"
              className="h-10 w-10 object-contain rounded-lg bg-white"
            />
            <span className="text-xl font-extrabold tracking-tight text-[#0F1B3D]">
              <span className="text-[#2F6B1F]">Agri</span>
              <span className="text-[#1F7A7A]">Link</span>
            </span>
          </button>

          {/* Zone 2: Navigation Links */}
          <nav className="flex items-center gap-3 sm:gap-6 text-sm sm:text-base font-medium text-slate-700">
            <button
              type="button"
              onClick={() => setActiveRole('home')}
              className={`min-h-[44px] px-2 hover:text-[#2F6B1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRole === 'home' ? 'text-[#2F6B1F] font-bold underline underline-offset-4' : ''
              }`}
            >
              {t.navHome}
            </button>

            <button
              type="button"
              onClick={() => setNotificationDrawerOpen(true)}
              className="min-h-[44px] px-2 inline-flex items-center gap-1.5 hover:text-[#1F7A7A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#1F7A7A]" />
              <span className="hidden sm:inline">{t.navNotifications}</span>
              <span className="font-mono-num text-xs font-bold text-[#1F7A7A]">
                ({notifications.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
              className="min-h-[44px] px-2.5 inline-flex items-center gap-1.5 text-[#0F1B3D] hover:text-[#2F6B1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer border border-slate-200 rounded-lg bg-slate-50"
            >
              <Globe className="w-4 h-4 text-[#1F7A7A]" />
              <span>{t.langSwitch}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveRole('admin')}
              className={`hidden md:inline-flex min-h-[44px] px-2 items-center gap-1 text-sm text-slate-500 hover:text-[#0F1B3D] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRole === 'admin' ? 'text-[#0F1B3D] font-bold underline underline-offset-4' : ''
              }`}
              title={t.navAdmin}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{t.navAdmin}</span>
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setGuidedDemoOpen(true)}
              className="min-h-[44px] px-3.5 sm:px-5 py-2 bg-[#2F6B1F] hover:bg-[#255718] text-white text-sm sm:text-base font-semibold rounded-xl inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              <span className="hidden sm:inline">{t.launchGuidedDemo}</span>
              <span className="sm:hidden">{t.guidedDemoShort}</span>
            </button>
          </div>
        </div>
      </header>
    </div>
  );
};

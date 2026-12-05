import React, { useMemo, useState } from 'react';
import {
  Building2,
  PhoneCall,
  Play,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
  Users,
} from 'lucide-react';
import {
  COPY,
  getProductLabel,
  getVillageLabel,
  PRODUCT_META,
  QUALITY_LABELS,
} from '../i18n/translations';
import { useAgriLink } from '../store/AgriLinkContext';
import { ProductId, UserRole } from '../types';

export const HomeView: React.FC = () => {
  const { lang, setActiveRole, offers, orders, setGuidedDemoOpen } = useAgriLink();
  const t = COPY[lang];
  const [productFilter, setProductFilter] = useState<'all' | ProductId>('all');

  const activeOffers = useMemo(
    () => offers.filter((o) => o.remainingKg > 0),
    [offers]
  );

  const filteredOffers = useMemo(() => {
    if (productFilter === 'all') return activeOffers;
    return activeOffers.filter((o) => o.product === productFilter);
  }, [activeOffers, productFilter]);

  const roleCards: Array<{
    role: UserRole;
    title: string;
    subtitle: string;
    cta: string;
    icon: React.ReactNode;
    accentBg: string;
    accentText: string;
    btnClass: string;
  }> = [
    {
      role: 'buyer',
      title: t.roles.buyer.title,
      subtitle: t.roles.buyer.subtitle,
      cta: t.roles.buyer.cta,
      icon: <ShoppingBag className="w-7 h-7" />,
      accentBg: 'bg-[#0F1B3D]/8',
      accentText: 'text-[#0F1B3D]',
      btnClass: 'bg-[#0F1B3D] hover:bg-[#1a2c5e] text-white',
    },
    {
      role: 'farmer_app',
      title: t.roles.farmerApp.title,
      subtitle: t.roles.farmerApp.subtitle,
      cta: t.roles.farmerApp.cta,
      icon: <Smartphone className="w-7 h-7" />,
      accentBg: 'bg-[#2F6B1F]/10',
      accentText: 'text-[#2F6B1F]',
      btnClass: 'bg-[#2F6B1F] hover:bg-[#255718] text-white',
    },
    {
      role: 'farmer_ivr',
      title: t.roles.farmerIvr.title,
      subtitle: t.roles.farmerIvr.subtitle,
      cta: t.roles.farmerIvr.cta,
      icon: <PhoneCall className="w-7 h-7" />,
      accentBg: 'bg-[#1F7A7A]/10',
      accentText: 'text-[#1F7A7A]',
      btnClass: 'bg-[#1F7A7A] hover:bg-[#176161] text-white',
    },
    {
      role: 'cooperative',
      title: t.roles.cooperative.title,
      subtitle: t.roles.cooperative.subtitle,
      cta: t.roles.cooperative.cta,
      icon: <Users className="w-7 h-7" />,
      accentBg: 'bg-[#2F6B1F]/10',
      accentText: 'text-[#2F6B1F]',
      btnClass: 'bg-[#2F6B1F] hover:bg-[#255718] text-white',
    },
    {
      role: 'transporter',
      title: t.roles.transporter.title,
      subtitle: t.roles.transporter.subtitle,
      cta: t.roles.transporter.cta,
      icon: <Truck className="w-7 h-7" />,
      accentBg: 'bg-[#1F7A7A]/10',
      accentText: 'text-[#1F7A7A]',
      btnClass: 'bg-[#1F7A7A] hover:bg-[#176161] text-white',
    },
  ];

  const totalVolumeKg = activeOffers.reduce((s, o) => s + o.remainingKg, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-10">
      {/* Hero Section */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <p className="text-sm sm:text-base font-semibold text-[#1F7A7A]">
              {t.brandTagline}
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F1B3D] leading-snug text-balance">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => setGuidedDemoOpen(true)}
                className="min-h-[52px] px-6 py-3 rounded-2xl bg-[#2F6B1F] hover:bg-[#255718] text-white text-base font-bold inline-flex items-center gap-2.5 transition-colors cursor-pointer shadow-sm"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>{t.launchGuidedDemo}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveRole('buyer')}
                className="min-h-[52px] px-6 py-3 rounded-2xl bg-[#0F1B3D] hover:bg-[#192b5e] text-white text-base font-semibold inline-flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>{t.roles.buyer.cta}</span>
              </button>
            </div>
          </div>

          {/* Clean Numeric Snapshot */}
          <div className="lg:col-span-4 bg-[#F6F8F6] rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
              <span className="text-base text-slate-600">{t.activeOffersCount}</span>
              <span className="text-2xl font-extrabold text-[#2F6B1F] font-mono-num">
                {activeOffers.length}
              </span>
            </div>
            <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
              <span className="text-base text-slate-600">
                {lang === 'ar' ? 'المخزون المتاح' : 'Volume disponible'}
              </span>
              <span className="text-2xl font-extrabold text-[#0F1B3D] font-mono-num">
                {totalVolumeKg.toLocaleString()} {t.kg}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-base text-slate-600">{t.activeOrdersCount}</span>
              <span className="text-2xl font-extrabold text-[#1F7A7A] font-mono-num">
                {orders.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Role Cards */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F1B3D]">
            {t.chooseRoleTitle}
          </h2>
          <button
            type="button"
            onClick={() => setActiveRole('admin')}
            className="text-sm text-slate-500 hover:text-[#0F1B3D] underline underline-offset-4 inline-flex items-center gap-1.5 min-h-[44px] px-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t.navAdmin}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roleCards.map((card) => (
            <div
              key={card.role}
              className="touch-card bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between gap-6 shadow-sm hover:border-slate-300"
            >
              <div className="space-y-3">
                <div
                  className={`w-14 h-14 rounded-2xl ${card.accentBg} ${card.accentText} flex items-center justify-center`}
                >
                  {card.icon}
                </div>
                <h3 className="text-xl font-bold text-[#0F1B3D]">{card.title}</h3>
                <p className="text-base text-slate-600 leading-relaxed">{card.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={() => setActiveRole(card.role)}
                className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-base font-bold transition-colors cursor-pointer ${card.btnClass}`}
              >
                {card.cta}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Live Marketplace Offers Directory */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F1B3D]">
            {t.marketplaceOffersTitle}
          </h2>

          {/* Interactive product filter buttons */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setProductFilter('all')}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                productFilter === 'all'
                  ? 'bg-white text-[#0F1B3D] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F1B3D]'
              }`}
            >
              {lang === 'ar' ? 'الكل' : 'Tous'} ({activeOffers.length})
            </button>
            {(Object.keys(PRODUCT_META) as ProductId[]).map((pid) => (
              <button
                key={pid}
                type="button"
                onClick={() => setProductFilter(pid)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  productFilter === pid
                    ? 'bg-white text-[#0F1B3D] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F1B3D]'
                }`}
              >
                {PRODUCT_META[pid].emoji} {getProductLabel(pid, lang)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOffers.map((offer) => (
            <div
              key={offer.id}
              className="rounded-2xl border border-slate-200 p-5 bg-[#FAFBF9] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-lg font-bold text-[#0F1B3D]">
                    {PRODUCT_META[offer.product].emoji} {getProductLabel(offer.product, lang)}
                  </div>
                  <div className="text-lg font-extrabold text-[#2F6B1F] font-mono-num whitespace-nowrap">
                    {offer.pricePerKg.toFixed(2)} {t.currency}/{t.kg}
                  </div>
                </div>

                {/* Unboxed metadata with typographic separators */}
                <div className="text-sm text-slate-600 flex flex-wrap items-center gap-1.5">
                  <span>{getVillageLabel(offer.village, lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#0F1B3D]">
                    {QUALITY_LABELS[offer.quality][lang]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">{offer.availableDate}</span>
                </div>

                <div className="text-base font-medium text-slate-800 pt-1">
                  {offer.sellerName}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 text-sm">
                <span className="font-bold text-[#0F1B3D] font-mono-num">
                  {offer.remainingKg} {t.kg}
                </span>

                {offer.isCooperative ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2F6B1F] text-white text-xs font-bold">
                    <Building2 className="w-3.5 h-3.5" />
                    {t.coop.badge} ({offer.cooperativeMembers || 15})
                  </span>
                ) : (
                  <span className="text-xs font-medium text-[#1F7A7A]">
                    {offer.source === 'ivr' ? t.farmer.sourceIvr : t.farmer.sourceApp}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

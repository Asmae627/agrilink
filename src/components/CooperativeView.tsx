import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, Users } from 'lucide-react';
import { getOffsetDate, SEED_COOPERATIVE } from '../data/seedData';
import {
  COPY,
  getProductLabel,
  getVillageLabel,
  PRODUCT_META,
  QUALITY_LABELS,
  VILLAGE_LABELS,
} from '../i18n/translations';
import { useAgriLink } from '../store/AgriLinkContext';
import { ProductId, QualityGrade, VillageId } from '../types';
import { ListenButton } from './ListenButton';

export const CooperativeView: React.FC = () => {
  const { lang, setActiveRole, offers, publishOffer } = useAgriLink();
  const t = COPY[lang];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const [product, setProduct] = useState<ProductId>('onions');
  const [totalKg, setTotalKg] = useState<number>(2000);
  const [membersCount, setMembersCount] = useState<number>(SEED_COOPERATIVE.members);
  const [pricePerKg, setPricePerKg] = useState<number>(2.9);
  const [quality, setQuality] = useState<QualityGrade>('A');
  const [village, setVillage] = useState<VillageId>(SEED_COOPERATIVE.village);
  const [availableDate, setAvailableDate] = useState<string>(getOffsetDate(0));
  const [successMsg, setSuccessMsg] = useState(false);

  const coopOffers = useMemo(
    () => offers.filter((o) => o.isCooperative),
    [offers]
  );

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    publishOffer({
      sellerId: SEED_COOPERATIVE.id,
      sellerName: SEED_COOPERATIVE.name,
      sellerPhone: SEED_COOPERATIVE.phone,
      village,
      product,
      quality,
      pricePerKg: Math.max(1, Number(pricePerKg) || 3.0),
      totalKg: Math.max(100, Number(totalKg) || 1000),
      availableDate,
      source: 'cooperative',
      isCooperative: true,
      cooperativeName: SEED_COOPERATIVE.name,
      cooperativeMembers: Math.max(2, Number(membersCount) || 10),
    });
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 5000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveRole('home')}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 cursor-pointer"
            aria-label={t.backHome}
          >
            <BackIcon className="w-5 h-5 text-[#0F1B3D]" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F1B3D]">
              {t.coop.title}
            </h1>
            <p className="text-sm text-slate-600">{SEED_COOPERATIVE.name}</p>
          </div>
        </div>

        <ListenButton text={t.coop.listenSummary} />
      </div>

      {successMsg && (
        <div className="rounded-2xl bg-[#2F6B1F]/10 border border-[#2F6B1F]/30 p-4 text-[#2F6B1F] font-bold flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <span>{t.farmer.offerPublished}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Bulk Offer Form */}
        <form
          onSubmit={handlePublish}
          className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-sm"
        >
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-[#0F1B3D] flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#2F6B1F]" />
              <span>{t.coop.publishBulk}</span>
            </h2>
            <p className="text-sm text-slate-600">{t.coop.subtitle}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {(Object.keys(PRODUCT_META) as ProductId[]).map((pid) => (
              <button
                key={pid}
                type="button"
                onClick={() => setProduct(pid)}
                className={`min-h-[52px] p-3 rounded-xl border font-bold text-sm sm:text-base flex items-center gap-2 cursor-pointer ${
                  product === pid
                    ? 'border-[#2F6B1F] bg-[#2F6B1F]/10 text-[#2F6B1F]'
                    : 'border-slate-200 bg-[#FAFBF9] text-[#0F1B3D]'
                }`}
              >
                <span className="text-xl">{PRODUCT_META[pid].emoji}</span>
                <span>{getProductLabel(pid, lang)}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="coop-qty" className="block text-sm font-bold text-[#0F1B3D]">
                {t.farmer.step2}
              </label>
              <input
                id="coop-qty"
                type="number"
                min={100}
                step={50}
                value={totalKg}
                onChange={(e) => setTotalKg(Number(e.target.value))}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 font-extrabold font-mono-num text-lg"
                required
              />
              <div className="flex gap-2">
                {[1000, 2500, 5000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setTotalKg(v)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold font-mono-num cursor-pointer"
                  >
                    {v} {t.kg}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="coop-members" className="block text-sm font-bold text-[#0F1B3D]">
                {t.coop.membersLabel}
              </label>
              <input
                id="coop-members"
                type="number"
                min={2}
                max={200}
                value={membersCount}
                onChange={(e) => setMembersCount(Number(e.target.value))}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 font-extrabold font-mono-num text-lg"
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="coop-price" className="block text-sm font-bold text-[#0F1B3D]">
                {t.farmer.pricePerKg}
              </label>
              <input
                id="coop-price"
                type="number"
                step={0.1}
                min={1}
                value={pricePerKg}
                onChange={(e) => setPricePerKg(Number(e.target.value))}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 font-extrabold font-mono-num text-lg text-[#2F6B1F]"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-[#0F1B3D]">
                {t.farmer.chooseQuality}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['A', 'B', 'C'] as QualityGrade[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuality(q)}
                    className={`min-h-[48px] rounded-xl border font-bold cursor-pointer ${
                      quality === q
                        ? 'bg-[#0F1B3D] text-white border-[#0F1B3D]'
                        : 'bg-white text-[#0F1B3D] border-slate-300'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="coop-village" className="block text-sm font-bold text-[#0F1B3D]">
                {t.farmer.village}
              </label>
              <select
                id="coop-village"
                value={village}
                onChange={(e) => setVillage(e.target.value as VillageId)}
                className="w-full min-h-[48px] px-3 rounded-xl border border-slate-300 bg-white font-semibold"
              >
                {(Object.keys(VILLAGE_LABELS) as VillageId[]).map((vid) => (
                  <option key={vid} value={vid}>
                    {getVillageLabel(vid, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="coop-date" className="block text-sm font-bold text-[#0F1B3D]">
                {t.farmer.availableDate}
              </label>
              <input
                id="coop-date"
                type="date"
                value={availableDate}
                min={getOffsetDate(0)}
                onChange={(e) => setAvailableDate(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-xl border border-slate-300 font-mono-num font-semibold"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[54px] rounded-2xl bg-[#2F6B1F] hover:bg-[#255718] text-white text-lg font-bold cursor-pointer shadow-sm"
          >
            {t.coop.publishBulk}
          </button>
        </form>

        {/* Active Cooperative Offers */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#0F1B3D]">
            {t.coop.activeCoopOffers}
          </h2>

          <div className="space-y-3">
            {coopOffers.map((offer) => (
              <div
                key={offer.id}
                className="rounded-2xl border border-[#2F6B1F]/30 bg-[#F6F8F6] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2F6B1F] text-white text-xs font-bold">
                    <Building2 className="w-3.5 h-3.5" />
                    {t.coop.badge}
                  </span>
                  <span className="text-xs font-bold text-[#1F7A7A] inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    <span className="font-mono-num">{offer.cooperativeMembers}</span>
                  </span>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="text-lg font-extrabold text-[#0F1B3D]">
                    {PRODUCT_META[offer.product].emoji} {getProductLabel(offer.product, lang)}
                  </span>
                  <span className="font-extrabold text-[#2F6B1F] font-mono-num">
                    {offer.pricePerKg.toFixed(2)} {t.currency}/{t.kg}
                  </span>
                </div>

                <div className="text-sm text-slate-600">
                  {getVillageLabel(offer.village, lang)} · {QUALITY_LABELS[offer.quality][lang]} ·{' '}
                  <span className="font-mono-num">{offer.availableDate}</span>
                </div>

                <div className="text-base font-extrabold font-mono-num text-[#0F1B3D]">
                  {offer.remainingKg} / {offer.totalKg} {t.kg}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

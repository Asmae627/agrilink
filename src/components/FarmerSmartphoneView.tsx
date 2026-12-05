import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coins,
  PackageCheck,
  Sprout,
  Wallet,
} from 'lucide-react';
import { getOffsetDate, SEED_FARMER_PROFILES } from '../data/seedData';
import {
  COPY,
  getProductLabel,
  getStatusLabel,
  getVillageLabel,
  PRODUCT_META,
  QUALITY_LABELS,
  VILLAGE_LABELS,
} from '../i18n/translations';
import { useAgriLink } from '../store/AgriLinkContext';
import { ProductId, QualityGrade, VillageId } from '../types';
import { ListenButton } from './ListenButton';

export const FarmerSmartphoneView: React.FC = () => {
  const {
    lang,
    setActiveRole,
    offers,
    orders,
    activeFarmerId,
    setActiveFarmerId,
    publishOffer,
    addNotification,
  } = useAgriLink();

  const t = COPY[lang];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const activeFarmer =
    SEED_FARMER_PROFILES.find((f) => f.id === activeFarmerId) || SEED_FARMER_PROFILES[0];

  const [tab, setTab] = useState<'sell' | 'money'>('sell');
  const [sellStep, setSellStep] = useState<1 | 2 | 3>(1);

  const [product, setProduct] = useState<ProductId>('tomatoes');
  const [quality, setQuality] = useState<QualityGrade>('A');
  const [pricePerKg, setPricePerKg] = useState<number>(3.8);
  const [totalKg, setTotalKg] = useState<number>(400);
  const [availableDate, setAvailableDate] = useState<string>(getOffsetDate(0));
  const [village, setVillage] = useState<VillageId>(activeFarmer.village);
  const [publishedBanner, setPublishedBanner] = useState(false);
  const [withdrawDone, setWithdrawDone] = useState(false);

  const myOffers = useMemo(
    () => offers.filter((o) => o.sellerId === activeFarmer.id),
    [offers, activeFarmer.id]
  );

  // Compute escrow & released revenue from orders allocating this farmer's produce
  const financialSummary = useMemo(() => {
    let escrowMad = 0;
    let releasedMad = 0;
    const allocationsList: Array<{
      orderRef: string;
      product: ProductId;
      kg: number;
      amount: number;
      status: typeof orders[number]['status'];
      date: string;
    }> = [];

    for (const order of orders) {
      for (const alloc of order.allocations) {
        if (alloc.sellerId === activeFarmer.id) {
          allocationsList.push({
            orderRef: order.reference,
            product: order.product,
            kg: alloc.allocatedKg,
            amount: alloc.subtotalMad,
            status: order.status,
            date: order.deliveryDate,
          });

          if (order.status === 'funds_released') {
            releasedMad += alloc.subtotalMad;
          } else if (
            order.status === 'paid_escrow' ||
            order.status === 'collected' ||
            order.status === 'delivered' ||
            order.status === 'confirmed' ||
            order.status === 'disputed'
          ) {
            escrowMad += alloc.subtotalMad;
          }
        }
      }
    }

    return { escrowMad, releasedMad, allocationsList };
  }, [orders, activeFarmer.id]);

  const handlePublish = () => {
    publishOffer({
      sellerId: activeFarmer.id,
      sellerName: activeFarmer.name,
      sellerPhone: activeFarmer.phone,
      village,
      product,
      quality,
      pricePerKg: Math.max(1, Number(pricePerKg) || 3.5),
      totalKg: Math.max(20, Number(totalKg) || 100),
      availableDate,
      source: 'app',
      isCooperative: false,
    });
    setPublishedBanner(true);
    setSellStep(1);
    setTimeout(() => setPublishedBanner(false), 5000);
  };

  const handleWithdraw = () => {
    if (financialSummary.releasedMad <= 0) return;
    addNotification({
      channel: 'SMS',
      recipientRole: 'Agriculteur',
      recipientLabel: activeFarmer.name,
      messageAr: `تم تسجيل طلب تحويل ${financialSummary.releasedMad.toFixed(2)} درهم بنجاح (محاكاة).`,
      messageFr: `Demande de virement simulée de ${financialSummary.releasedMad.toFixed(2)} DH enregistrée.`,
    });
    setWithdrawDone(true);
    setTimeout(() => setWithdrawDone(false), 4000);
  };

  const screenSpeechText =
    tab === 'sell'
      ? t.farmer.listenSummary
      : lang === 'ar'
      ? `رصيدك المحرر هو ${financialSummary.releasedMad.toFixed(0)} درهم، والفلوس المحجوزة حتى يوصل المنتوج هي ${financialSummary.escrowMad.toFixed(0)} درهم.`
      : `Votre solde disponible est de ${financialSummary.releasedMad.toFixed(0)} dirhams, et vos fonds en séquestre s'élèvent à ${financialSummary.escrowMad.toFixed(0)} dirhams.`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header Row */}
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
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F1B3D]">
            {t.farmer.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={activeFarmerId}
            onChange={(e) => {
              const id = e.target.value;
              setActiveFarmerId(id);
              const found = SEED_FARMER_PROFILES.find((f) => f.id === id);
              if (found) setVillage(found.village);
            }}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm sm:text-base font-semibold text-[#0F1B3D]"
          >
            {SEED_FARMER_PROFILES.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>

          <ListenButton text={screenSpeechText} />
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1.5 bg-white rounded-2xl border border-slate-200">
        <button
          type="button"
          onClick={() => setTab('sell')}
          className={`min-h-[48px] px-4 py-2.5 rounded-xl text-base font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            tab === 'sell'
              ? 'bg-[#2F6B1F] text-white'
              : 'text-[#0F1B3D] hover:bg-slate-100'
          }`}
        >
          <Sprout className="w-5 h-5" />
          <span>{t.farmer.tabSell}</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('money')}
          className={`min-h-[48px] px-4 py-2.5 rounded-xl text-base font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            tab === 'money'
              ? 'bg-[#1F7A7A] text-white'
              : 'text-[#0F1B3D] hover:bg-slate-100'
          }`}
        >
          <Wallet className="w-5 h-5" />
          <span>{t.farmer.tabMoney}</span>
        </button>
      </div>

      {publishedBanner && (
        <div className="rounded-2xl bg-[#2F6B1F]/10 border border-[#2F6B1F]/30 p-4 text-[#2F6B1F] font-bold flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <span>{t.farmer.offerPublished}</span>
        </div>
      )}

      {/* TAB 1: JE VENDS (3 Steps) */}
      {tab === 'sell' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          {/* Step Progress */}
          <div className="grid grid-cols-3 gap-2">
            {([
              { num: 1 as const, label: t.farmer.step1 },
              { num: 2 as const, label: t.farmer.step2 },
              { num: 3 as const, label: t.farmer.step3 },
            ]).map((st) => (
              <button
                key={st.num}
                type="button"
                onClick={() => setSellStep(st.num)}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                  sellStep === st.num
                    ? 'border-[#2F6B1F] bg-[#2F6B1F]/10 text-[#2F6B1F]'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {sellStep === 1 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="block text-lg font-bold text-[#0F1B3D]">
                  {t.farmer.chooseProduct}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(Object.keys(PRODUCT_META) as ProductId[]).map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setProduct(pid)}
                      className={`min-h-[60px] p-4 rounded-2xl border text-base font-bold flex items-center gap-3 cursor-pointer ${
                        product === pid
                          ? 'border-[#2F6B1F] bg-[#2F6B1F]/10 text-[#2F6B1F]'
                          : 'border-slate-200 bg-[#FAFBF9] text-[#0F1B3D]'
                      }`}
                    >
                      <span className="text-2xl">{PRODUCT_META[pid].emoji}</span>
                      <span>{getProductLabel(pid, lang)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="block text-base font-bold text-[#0F1B3D]">
                    {t.farmer.chooseQuality}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['A', 'B', 'C'] as QualityGrade[]).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setQuality(q)}
                        className={`min-h-[48px] rounded-xl border font-bold text-base cursor-pointer ${
                          quality === q
                            ? 'bg-[#0F1B3D] text-white border-[#0F1B3D]'
                            : 'bg-white text-[#0F1B3D] border-slate-300'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                  <p className="text-sm text-slate-500">{QUALITY_LABELS[quality][lang]}</p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="farmer-price" className="block text-base font-bold text-[#0F1B3D]">
                    {t.farmer.pricePerKg}
                  </label>
                  <input
                    id="farmer-price"
                    type="number"
                    step={0.1}
                    min={1}
                    max={30}
                    value={pricePerKg}
                    onChange={(e) => setPricePerKg(Number(e.target.value))}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 text-xl font-extrabold font-mono-num text-[#2F6B1F]"
                  />
                  <p className="text-sm text-slate-500">
                    {t.farmer.suggestedPrice}{' '}
                    <span className="font-mono-num font-semibold">
                      {PRODUCT_META[product].typicalPrice} {t.currency}
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSellStep(2)}
                className="w-full min-h-[52px] rounded-2xl bg-[#2F6B1F] hover:bg-[#255718] text-white text-lg font-bold cursor-pointer"
              >
                {t.farmer.next}
              </button>
            </div>
          )}

          {sellStep === 2 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <label htmlFor="farmer-qty" className="block text-lg font-bold text-[#0F1B3D]">
                  {t.farmer.step2}
                </label>
                <input
                  id="farmer-qty"
                  type="number"
                  min={20}
                  max={20000}
                  step={10}
                  value={totalKg}
                  onChange={(e) => setTotalKg(Number(e.target.value))}
                  className="w-full min-h-[56px] px-4 rounded-2xl border border-slate-300 text-2xl font-extrabold font-mono-num text-center text-[#0F1B3D]"
                />
                <div className="grid grid-cols-4 gap-2 pt-2">
                  {[150, 300, 500, 1000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTotalKg(val)}
                      className="min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 font-bold font-mono-num text-[#0F1B3D] cursor-pointer"
                    >
                      {val} {t.kg}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSellStep(1)}
                  className="min-h-[52px] px-6 rounded-2xl border border-slate-300 font-bold text-[#0F1B3D] cursor-pointer"
                >
                  {t.farmer.prev}
                </button>
                <button
                  type="button"
                  onClick={() => setSellStep(3)}
                  className="flex-1 min-h-[52px] rounded-2xl bg-[#2F6B1F] hover:bg-[#255718] text-white text-lg font-bold cursor-pointer"
                >
                  {t.farmer.next}
                </button>
              </div>
            </div>
          )}

          {sellStep === 3 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label htmlFor="farmer-village" className="block text-base font-bold text-[#0F1B3D]">
                    {t.farmer.village}
                  </label>
                  <select
                    id="farmer-village"
                    value={village}
                    onChange={(e) => setVillage(e.target.value as VillageId)}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-base font-semibold text-[#0F1B3D]"
                  >
                    {(Object.keys(VILLAGE_LABELS) as VillageId[]).map((vid) => (
                      <option key={vid} value={vid}>
                        {getVillageLabel(vid, lang)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="farmer-date" className="block text-base font-bold text-[#0F1B3D]">
                    {t.farmer.availableDate}
                  </label>
                  <input
                    id="farmer-date"
                    type="date"
                    value={availableDate}
                    min={getOffsetDate(0)}
                    onChange={(e) => setAvailableDate(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 text-base font-semibold font-mono-num text-[#0F1B3D]"
                  />
                </div>
              </div>

              {/* Quick Summary */}
              <div className="rounded-2xl bg-[#F6F8F6] border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="text-base font-bold text-[#0F1B3D]">
                  {PRODUCT_META[product].emoji} {getProductLabel(product, lang)} ·{' '}
                  <span className="font-mono-num">
                    {totalKg} {t.kg}
                  </span>{' '}
                  · {QUALITY_LABELS[quality][lang]}
                </div>
                <div className="text-xl font-extrabold text-[#2F6B1F] font-mono-num">
                  {(totalKg * pricePerKg).toFixed(2)} {t.currency}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSellStep(2)}
                  className="min-h-[52px] px-6 rounded-2xl border border-slate-300 font-bold text-[#0F1B3D] cursor-pointer"
                >
                  {t.farmer.prev}
                </button>
                <button
                  type="button"
                  onClick={handlePublish}
                  className="flex-1 min-h-[52px] rounded-2xl bg-[#2F6B1F] hover:bg-[#255718] text-white text-lg font-bold cursor-pointer shadow-sm"
                >
                  {t.farmer.publishOffer}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MES VENTES ET MON ARGENT */}
      {tab === 'money' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
              <div className="text-base text-slate-600">{t.farmer.releasedBalance}</div>
              <div className="text-3xl font-extrabold text-[#2F6B1F] font-mono-num">
                {financialSummary.releasedMad.toFixed(2)} {t.currency}
              </div>
              <button
                type="button"
                disabled={financialSummary.releasedMad <= 0}
                onClick={handleWithdraw}
                className="mt-3 w-full min-h-[46px] rounded-xl bg-[#2F6B1F] disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Coins className="w-5 h-5" />
                <span>{t.farmer.withdrawBtn}</span>
              </button>
              {withdrawDone && (
                <p className="text-sm font-bold text-[#2F6B1F] pt-1">
                  {t.farmer.withdrawSuccess}
                </p>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
              <div className="text-base text-slate-600">{t.farmer.pendingEscrow}</div>
              <div className="text-3xl font-extrabold text-[#1F7A7A] font-mono-num">
                {financialSummary.escrowMad.toFixed(2)} {t.currency}
              </div>
              <p className="text-sm text-slate-500 pt-2">
                {lang === 'ar'
                  ? 'كتتحرر أوتوماتيكياً فاش كيأكد المشتري استلام السلعة.'
                  : 'Libérés automatiquement dès que l’acheteur confirme la réception.'}
              </p>
            </div>
          </div>

          {/* Orders Involving This Farmer */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0F1B3D] flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-[#2F6B1F]" />
              <span>{t.farmer.tabMoney}</span>
            </h2>

            {financialSummary.allocationsList.length === 0 ? (
              <p className="text-slate-500 text-base">
                {lang === 'ar'
                  ? 'مازال ما كاينة طلبات مرتبطة بهاد الحساب.'
                  : 'Aucune vente assignée pour ce profil pour le moment.'}
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {financialSummary.allocationsList.map((item, i) => (
                  <div
                    key={`${item.orderRef}_${i}`}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-[#0F1B3D]">
                        {PRODUCT_META[item.product].emoji} {getProductLabel(item.product, lang)} ·{' '}
                        <span className="font-mono-num">
                          {item.kg} {t.kg}
                        </span>
                      </div>
                      <div className="text-sm text-slate-500 font-mono-num">
                        {item.orderRef} · {item.date} · {getStatusLabel(item.status, lang)}
                      </div>
                    </div>
                    <div className="text-lg font-extrabold text-[#2F6B1F] font-mono-num">
                      {item.amount.toFixed(2)} {t.currency}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Offers List */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0F1B3D]">{t.farmer.myActiveOffers}</h2>
            <div className="divide-y divide-slate-200">
              {myOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-[#0F1B3D]">
                      {PRODUCT_META[offer.product].emoji} {getProductLabel(offer.product, lang)} (
                      {offer.quality})
                    </div>
                    <div className="text-sm text-slate-500">
                      {getVillageLabel(offer.village, lang)} ·{' '}
                      <span className="font-mono-num">{offer.availableDate}</span> ·{' '}
                      {offer.source === 'ivr' ? t.farmer.sourceIvr : t.farmer.sourceApp}
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="font-extrabold font-mono-num text-[#0F1B3D]">
                      {offer.remainingKg} / {offer.totalKg} {t.kg}
                    </div>
                    <div className="text-sm font-bold font-mono-num text-[#2F6B1F]">
                      {offer.pricePerKg.toFixed(2)} {t.currency}/{t.kg}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

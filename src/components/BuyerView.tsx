import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { getOffsetDate, SEED_BUYERS } from '../data/seedData';
import {
  CITY_LABELS,
  COPY,
  getCityLabel,
  getProductLabel,
  getStatusLabel,
  PRODUCT_META,
  QUALITY_LABELS,
} from '../i18n/translations';
import { useAgriLink } from '../store/AgriLinkContext';
import {
  BuyerDemand,
  DestinationCityId,
  OrderStatus,
  ProductId,
  QualityGrade,
  SmartPoolProposal,
} from '../types';
import { buildSmartPoolProposal } from '../utils/smartPool';

export const BuyerView: React.FC = () => {
  const {
    lang,
    setActiveRole,
    offers,
    orders,
    settings,
    activeBuyerId,
    setActiveBuyerId,
    createAndPayOrder,
    confirmBuyerReception,
    raiseDispute,
  } = useAgriLink();

  const t = COPY[lang];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [product, setProduct] = useState<ProductId>('tomatoes');
  const [quantityKg, setQuantityKg] = useState<number>(600);
  const [deliveryDate, setDeliveryDate] = useState<string>(getOffsetDate(1));
  const [destinationCity, setDestinationCity] = useState<DestinationCityId>('fes');
  const [minQuality, setMinQuality] = useState<QualityGrade>('B');
  const [proposal, setProposal] = useState<SmartPoolProposal | null>(null);
  const [latestOrderId, setLatestOrderId] = useState<string | null>(null);

  const [disputeOrderId, setDisputeOrderId] = useState<string | null>(null);
  const [disputeText, setDisputeText] = useState('');

  const buyerOrders = useMemo(
    () => orders.filter((o) => o.buyerId === activeBuyerId),
    [orders, activeBuyerId]
  );

  const handleComputePool = (e: React.FormEvent) => {
    e.preventDefault();
    const demand: BuyerDemand = {
      buyerId: activeBuyerId,
      product,
      quantityKg: Math.max(20, Number(quantityKg) || 100),
      deliveryDate,
      destinationCity,
      minQuality,
    };
    const result = buildSmartPoolProposal(demand, offers, settings);
    setProposal(result);
    setStep(2);
  };

  const handleConfirmPay = () => {
    if (!proposal || proposal.fulfilledKg <= 0) return;
    const created = createAndPayOrder(proposal);
    setLatestOrderId(created.id);
    setStep(3);
  };

  const timelineSteps: OrderStatus[] = [
    'created',
    'paid_escrow',
    'collected',
    'delivered',
    'funds_released',
  ];

  const getStepIndex = (status: OrderStatus): number => {
    if (status === 'confirmed') return 4;
    const idx = timelineSteps.indexOf(status);
    return idx === -1 ? 1 : idx;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Bar */}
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
              {t.buyer.title}
            </h1>
          </div>
        </div>

        {/* Switcher between seeded buyers */}
        <div className="flex items-center gap-2">
          <label htmlFor="buyer-select" className="text-sm font-medium text-slate-600">
            {t.buyer.profileLabel}
          </label>
          <select
            id="buyer-select"
            value={activeBuyerId}
            onChange={(e) => {
              setActiveBuyerId(e.target.value);
              const found = SEED_BUYERS.find((b) => b.id === e.target.value);
              if (found) setDestinationCity(found.city);
            }}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-base font-semibold text-[#0F1B3D]"
          >
            {SEED_BUYERS.map((b) => (
              <option key={b.id} value={b.id}>
                {lang === 'ar' ? b.nameAr : b.nameFr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3-Step Indicator Tabs */}
      <div className="grid grid-cols-3 gap-2 p-1.5 bg-white rounded-2xl border border-slate-200">
        {([
          { num: 1 as const, label: t.buyer.step1 },
          { num: 2 as const, label: t.buyer.step2 },
          { num: 3 as const, label: t.buyer.step3 },
        ]).map((item) => {
          const disabled = item.num === 2 && !proposal;
          return (
            <button
              key={item.num}
              type="button"
              disabled={disabled}
              onClick={() => setStep(item.num)}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-sm sm:text-base font-bold transition-colors whitespace-nowrap truncate ${
                step === item.num
                  ? 'bg-[#0F1B3D] text-white'
                  : disabled
                  ? 'text-slate-400 cursor-not-allowed'
                  : 'text-slate-700 hover:bg-slate-100 cursor-pointer'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* STEP 1: Demand Form */}
      {step === 1 && (
        <form
          onSubmit={handleComputePool}
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm"
        >
          <div className="space-y-3">
            <label className="block text-base font-bold text-[#0F1B3D]">
              {t.buyer.product}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(Object.keys(PRODUCT_META) as ProductId[]).map((pid) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => setProduct(pid)}
                  className={`min-h-[56px] p-3.5 rounded-2xl border text-base font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
                    product === pid
                      ? 'border-[#2F6B1F] bg-[#2F6B1F]/10 text-[#2F6B1F]'
                      : 'border-slate-200 bg-[#FAFBF9] text-[#0F1B3D] hover:border-slate-300'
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
              <label htmlFor="qty-input" className="block text-base font-bold text-[#0F1B3D]">
                {t.buyer.quantity}
              </label>
              <input
                id="qty-input"
                type="number"
                min={20}
                max={10000}
                step={10}
                value={quantityKg}
                onChange={(e) => setQuantityKg(Number(e.target.value))}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 text-lg font-bold font-mono-num text-[#0F1B3D]"
                required
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[250, 500, 1000, 2000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuantityKg(preset)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-semibold font-mono-num text-slate-700 cursor-pointer"
                  >
                    {preset} {t.kg}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="date-input" className="block text-base font-bold text-[#0F1B3D]">
                {t.buyer.deliveryDate}
              </label>
              <input
                id="date-input"
                type="date"
                value={deliveryDate}
                min={getOffsetDate(0)}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 text-base font-semibold font-mono-num text-[#0F1B3D]"
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="region-select" className="block text-base font-bold text-[#0F1B3D]">
                {t.buyer.region}
              </label>
              <select
                id="region-select"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value as DestinationCityId)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 text-base font-semibold text-[#0F1B3D] bg-white"
              >
                {(Object.keys(CITY_LABELS) as DestinationCityId[]).map((cid) => (
                  <option key={cid} value={cid}>
                    {getCityLabel(cid, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-base font-bold text-[#0F1B3D]">
                {t.buyer.quality}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['A', 'B', 'C'] as QualityGrade[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setMinQuality(q)}
                    className={`min-h-[48px] px-2 py-2 rounded-xl border text-sm sm:text-base font-bold transition-colors cursor-pointer ${
                      minQuality === q
                        ? 'border-[#1F7A7A] bg-[#1F7A7A] text-white'
                        : 'border-slate-300 bg-white text-[#0F1B3D] hover:bg-slate-50'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500">{QUALITY_LABELS[minQuality][lang]}</p>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[54px] rounded-2xl bg-[#2F6B1F] hover:bg-[#255718] text-white text-lg font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-sm"
          >
            <Sparkles className="w-5 h-5" />
            <span>{t.buyer.findSmartPool}</span>
          </button>
        </form>
      )}

      {/* STEP 2: SmartPool Proposal (NO farmer names revealed) */}
      {step === 2 && proposal && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1B3D]">
                {t.buyer.poolTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {PRODUCT_META[proposal.demand.product].emoji}{' '}
                {getProductLabel(proposal.demand.product, lang)} ·{' '}
                {getCityLabel(proposal.demand.destinationCity, lang)} ·{' '}
                <span className="font-mono-num">{proposal.demand.deliveryDate}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 text-sm font-bold text-[#0F1B3D] hover:bg-slate-50 cursor-pointer"
            >
              {lang === 'ar' ? 'تعديل الطلب' : 'Modifier le besoin'}
            </button>
          </div>

          {proposal.fulfilledKg === 0 ? (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 text-amber-900 space-y-3">
              <div className="flex items-center gap-2 font-bold text-lg">
                <AlertTriangle className="w-5 h-5" />
                <span>{t.buyer.noOffersError}</span>
              </div>
            </div>
          ) : (
            <>
              {proposal.isPartial && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-amber-900 flex items-center gap-3 text-base font-medium">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span>
                    {t.buyer.partialWarning}{' '}
                    <strong className="font-mono-num">
                      {proposal.fulfilledKg} {t.kg}
                    </strong>{' '}
                    ({lang === 'ar' ? 'من أصل' : 'sur'} {proposal.requestedKg} {t.kg}).
                  </span>
                </div>
              )}

              {/* Aggregated Pool Summary without farmer names */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-[#F6F8F6] border border-slate-200 p-4">
                  <div className="text-sm text-slate-600">{t.buyer.farmersInvolved}</div>
                  <div className="text-2xl font-extrabold text-[#2F6B1F] font-mono-num mt-1">
                    {proposal.farmersCount}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {lang === 'ar' ? 'جهة فاس مكناس' : 'Fès-Meknès (anonymisé)'}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F6F8F6] border border-slate-200 p-4">
                  <div className="text-sm text-slate-600">
                    {lang === 'ar' ? 'الكمية المجمعة' : 'Quantité sécurisée'}
                  </div>
                  <div className="text-2xl font-extrabold text-[#0F1B3D] font-mono-num mt-1">
                    {proposal.fulfilledKg} {t.kg}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 font-mono-num">
                    ~{proposal.averagePricePerKg.toFixed(2)} {t.currency}/{t.kg}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F6F8F6] border border-slate-200 p-4">
                  <div className="text-sm text-slate-600">{t.buyer.deliveryDate}</div>
                  <div className="text-2xl font-extrabold text-[#1F7A7A] font-mono-num mt-1">
                    {proposal.demand.deliveryDate}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 font-mono-num">
                    {proposal.routeDistanceKm} {t.km}
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-500">{t.buyer.poolPrivacyNote}</p>

              {/* Price Breakdown */}
              <div className="rounded-2xl border border-slate-200 divide-y divide-slate-200">
                <div className="flex items-center justify-between p-4 text-base">
                  <span className="text-slate-600">{t.buyer.merchandiseCost}</span>
                  <span className="font-bold font-mono-num text-[#0F1B3D]">
                    {proposal.merchandiseCost.toFixed(2)} {t.currency}
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 text-base">
                  <span className="text-slate-600">
                    {t.buyer.transportCost} ({proposal.routeDistanceKm} {t.km})
                  </span>
                  <span className="font-bold font-mono-num text-[#0F1B3D]">
                    {proposal.transportCost.toFixed(2)} {t.currency}
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 text-base">
                  <span className="text-slate-600">
                    {t.buyer.commissionCost} ({proposal.commissionRate}%)
                  </span>
                  <span className="font-bold font-mono-num text-[#0F1B3D]">
                    {proposal.commissionAmount.toFixed(2)} {t.currency}
                  </span>
                </div>
                <div className="flex items-center justify-between p-5 bg-[#0F1B3D] text-white rounded-b-2xl">
                  <span className="text-lg font-bold">{t.buyer.totalToPay}</span>
                  <span className="text-2xl font-extrabold font-mono-num">
                    {proposal.totalPrice.toFixed(2)} {t.currency}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-[#1F7A7A]/10 border border-[#1F7A7A]/25 p-4 flex items-center gap-3 text-sm sm:text-base text-[#0F1B3D]">
                <Lock className="w-5 h-5 text-[#1F7A7A] shrink-0" />
                <span>{t.buyer.escrowNotice}</span>
              </div>

              <button
                type="button"
                onClick={handleConfirmPay}
                className="w-full min-h-[54px] rounded-2xl bg-[#2F6B1F] hover:bg-[#255718] text-white text-lg font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-sm"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>{t.buyer.confirmAndPay}</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* STEP 3: Orders Tracking & Confirmation */}
      {step === 3 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#0F1B3D]">{t.buyer.myOrders}</h2>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2F6B1F] text-white text-sm font-bold cursor-pointer"
            >
              {lang === 'ar' ? '+ طلب جديد' : '+ Nouvelle demande'}
            </button>
          </div>

          {buyerOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
              {lang === 'ar' ? 'مازال ما درتي حتى طلب.' : 'Aucune commande pour ce profil.'}
            </div>
          ) : (
            buyerOrders.map((order) => {
              const currentStepIdx = getStepIndex(order.status);
              const isHighlighted = order.id === latestOrderId;

              return (
                <div
                  key={order.id}
                  className={`bg-white rounded-3xl border p-6 space-y-5 shadow-sm ${
                    isHighlighted ? 'border-[#2F6B1F]' : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-sm font-mono-num text-slate-500">
                        {order.reference} · {order.deliveryDate} ·{' '}
                        {getCityLabel(order.destinationCity, lang)}
                      </div>
                      <h3 className="text-xl font-extrabold text-[#0F1B3D]">
                        {PRODUCT_META[order.product].emoji}{' '}
                        {getProductLabel(order.product, lang)} —{' '}
                        <span className="font-mono-num">
                          {order.fulfilledKg} {t.kg}
                        </span>
                      </h3>
                      <div className="text-sm text-slate-600">
                        {t.buyer.farmersInvolved}:{' '}
                        <strong className="font-mono-num">{order.farmersCount}</strong>
                        {order.transporterName ? (
                          <>
                            {' '}
                            · <Truck className="w-4 h-4 inline text-[#1F7A7A]" />{' '}
                            {order.transporterName}
                          </>
                        ) : null}
                      </div>
                    </div>

                    <div className="text-end">
                      <div className="text-2xl font-extrabold text-[#0F1B3D] font-mono-num">
                        {order.totalPrice.toFixed(2)} {t.currency}
                      </div>
                      <div className="text-sm font-bold text-[#1F7A7A] mt-0.5">
                        {getStatusLabel(order.status, lang)}
                      </div>
                    </div>
                  </div>

                  {/* Visual Status Progress */}
                  {order.status !== 'disputed' ? (
                    <div className="grid grid-cols-5 gap-2 pt-2">
                      {timelineSteps.map((st, idx) => {
                        const active = idx <= currentStepIdx;
                        return (
                          <div key={st} className="space-y-1.5">
                            <div
                              className={`h-2 rounded-full ${
                                active ? 'bg-[#2F6B1F]' : 'bg-slate-200'
                              }`}
                            />
                            <div
                              className={`text-xs font-semibold leading-tight ${
                                active ? 'text-[#0F1B3D]' : 'text-slate-400'
                              }`}
                            >
                              {getStatusLabel(st, lang)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-red-900 flex items-center gap-3">
                      <ShieldAlert className="w-5 h-5 shrink-0" />
                      <div>
                        <div className="font-bold">{getStatusLabel('disputed', lang)}</div>
                        <div className="text-sm">{order.disputeReason}</div>
                      </div>
                    </div>
                  )}

                  {/* Actions when Delivered */}
                  {order.status === 'delivered' && (
                    <div className="pt-2 space-y-3">
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => confirmBuyerReception(order.id)}
                          className="flex-1 min-h-[50px] px-5 py-3 rounded-xl bg-[#2F6B1F] hover:bg-[#255718] text-white font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                          <span>{t.buyer.confirmReception}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setDisputeOrderId(disputeOrderId === order.id ? null : order.id)
                          }
                          className="min-h-[50px] px-5 py-3 rounded-xl border border-red-300 text-red-700 hover:bg-red-50 font-bold text-base cursor-pointer"
                        >
                          {t.buyer.reportDispute}
                        </button>
                      </div>

                      {disputeOrderId === order.id && (
                        <div className="flex flex-col sm:flex-row gap-2 pt-2">
                          <input
                            type="text"
                            value={disputeText}
                            onChange={(e) => setDisputeText(e.target.value)}
                            placeholder={t.buyer.disputePlaceholder}
                            className="flex-1 min-h-[44px] px-4 rounded-xl border border-slate-300 text-base"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (disputeText.trim()) {
                                raiseDispute(order.id, disputeText.trim());
                                setDisputeOrderId(null);
                                setDisputeText('');
                              }
                            }}
                            className="min-h-[44px] px-5 rounded-xl bg-red-600 text-white font-bold cursor-pointer"
                          >
                            {t.buyer.submitDispute}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Automatic Fund Distribution Card on Funds Released */}
                  {order.status === 'funds_released' && (
                    <div className="rounded-2xl bg-[#2F6B1F]/8 border border-[#2F6B1F]/25 p-5 space-y-3">
                      <div className="font-bold text-base text-[#2F6B1F] flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5" />
                        <span>{t.buyer.payoutSplitTitle}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                        <div className="bg-white rounded-xl p-3 border border-slate-200">
                          <div className="text-slate-500">{t.buyer.toProducers}</div>
                          <div className="text-lg font-extrabold text-[#2F6B1F] font-mono-num mt-0.5">
                            {order.merchandiseCost.toFixed(2)} {t.currency}
                          </div>
                        </div>
                        <div className="bg-white rounded-xl p-3 border border-slate-200">
                          <div className="text-slate-500">{t.buyer.toTransporter}</div>
                          <div className="text-lg font-extrabold text-[#1F7A7A] font-mono-num mt-0.5">
                            {order.transportCost.toFixed(2)} {t.currency}
                          </div>
                        </div>
                        <div className="bg-white rounded-xl p-3 border border-slate-200">
                          <div className="text-slate-500">{t.buyer.toAgriLink}</div>
                          <div className="text-lg font-extrabold text-[#0F1B3D] font-mono-num mt-0.5">
                            {order.commissionAmount.toFixed(2)} {t.currency}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

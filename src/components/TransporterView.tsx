import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  QrCode,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { SEED_TRANSPORTERS } from '../data/seedData';
import {
  COPY,
  getCityLabel,
  getProductLabel,
  getStatusLabel,
  getVillageLabel,
  PRODUCT_META,
} from '../i18n/translations';
import { useAgriLink } from '../store/AgriLinkContext';
import { Order } from '../types';

export const TransporterView: React.FC = () => {
  const {
    lang,
    setActiveRole,
    orders,
    activeTransporterId,
    setActiveTransporterId,
    acceptTransportMission,
    confirmQrPickup,
    confirmQrDelivery,
  } = useAgriLink();

  const t = COPY[lang];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const activeTransporter =
    SEED_TRANSPORTERS.find((tr) => tr.id === activeTransporterId) || SEED_TRANSPORTERS[0];

  const [qrModal, setQrModal] = useState<{
    order: Order;
    mode: 'pickup' | 'deliver';
  } | null>(null);

  const availableMissions = useMemo(
    () => orders.filter((o) => o.status === 'paid_escrow' && !o.transporterId),
    [orders]
  );

  const activeMissions = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.transporterId === activeTransporter.id &&
          (o.status === 'paid_escrow' || o.status === 'collected' || o.status === 'delivered')
      ),
    [orders, activeTransporter.id]
  );

  const completedHistory = useMemo(
    () =>
      orders.filter(
        (o) => o.transporterId === activeTransporter.id && o.status === 'funds_released'
      ),
    [orders, activeTransporter.id]
  );

  const releasedTotal = completedHistory.reduce((s, o) => s + o.transportCost, 0);
  const pendingTotal = activeMissions.reduce((s, o) => s + o.transportCost, 0);

  const handleConfirmQr = () => {
    if (!qrModal) return;
    if (qrModal.mode === 'pickup') {
      confirmQrPickup(qrModal.order.id);
    } else {
      confirmQrDelivery(qrModal.order.id);
    }
    setQrModal(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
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
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F1B3D]">
              {t.transporter.title}
            </h1>
            <p className="text-sm text-slate-600">
              {lang === 'ar' ? activeTransporter.vehicleAr : activeTransporter.vehicleFr}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="transporter-select" className="text-sm font-medium text-slate-600">
            {t.transporter.selectProfile}
          </label>
          <select
            id="transporter-select"
            value={activeTransporterId}
            onChange={(e) => setActiveTransporterId(e.target.value)}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm sm:text-base font-semibold text-[#0F1B3D]"
          >
            {SEED_TRANSPORTERS.map((tr) => (
              <option key={tr.id} value={tr.id}>
                {tr.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Earnings KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between shadow-sm">
          <div>
            <div className="text-sm text-slate-600">{t.transporter.totalReleased}</div>
            <div className="text-2xl font-extrabold text-[#2F6B1F] font-mono-num mt-1">
              {releasedTotal.toFixed(2)} {t.currency}
            </div>
          </div>
          <Wallet className="w-8 h-8 text-[#2F6B1F]" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between shadow-sm">
          <div>
            <div className="text-sm text-slate-600">{t.transporter.totalPending}</div>
            <div className="text-2xl font-extrabold text-[#1F7A7A] font-mono-num mt-1">
              {pendingTotal.toFixed(2)} {t.currency}
            </div>
          </div>
          <Truck className="w-8 h-8 text-[#1F7A7A]" />
        </div>
      </div>

      {/* Active Missions */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#0F1B3D]">
          {t.transporter.activeMissions} ({activeMissions.length})
        </h2>

        {activeMissions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-slate-500">
            {lang === 'ar'
              ? 'ما عندك حتى مهمة جارية دابا. قبل مهمة من الأسفل.'
              : 'Aucune mission active. Acceptez une mission disponible ci-dessous.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {activeMissions.map((order) => {
              const uniqueVillages = Array.from(
                new Set(order.allocations.map((a) => getVillageLabel(a.village, lang)))
              );

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl border border-[#1F7A7A]/35 p-6 space-y-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-sm font-mono-num text-slate-500">
                        {order.reference} · {order.deliveryDate} · {getStatusLabel(order.status, lang)}
                      </div>
                      <h3 className="text-xl font-extrabold text-[#0F1B3D]">
                        {PRODUCT_META[order.product].emoji}{' '}
                        {getProductLabel(order.product, lang)} —{' '}
                        <span className="font-mono-num">
                          {order.fulfilledKg} {t.kg}
                        </span>
                      </h3>
                    </div>

                    <div className="text-end">
                      <div className="text-sm text-slate-500">{t.transporter.payout}</div>
                      <div className="text-2xl font-extrabold text-[#1F7A7A] font-mono-num">
                        {order.transportCost.toFixed(2)} {t.currency}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-[#F6F8F6] rounded-2xl p-4 border border-slate-200">
                    <div>
                      <div className="font-bold text-[#0F1B3D] flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#2F6B1F]" />
                        <span>{t.transporter.pickupPoints}</span>
                      </div>
                      <div className="text-slate-700 mt-1">{uniqueVillages.join(' · ')}</div>
                    </div>
                    <div>
                      <div className="font-bold text-[#0F1B3D] flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#1F7A7A]" />
                        <span>{t.transporter.deliverTo}</span>
                      </div>
                      <div className="text-slate-700 mt-1">
                        {getCityLabel(order.destinationCity, lang)} —{' '}
                        {lang === 'ar' ? order.buyerNameAr : order.buyerNameFr}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {order.status === 'paid_escrow' && (
                      <button
                        type="button"
                        onClick={() => setQrModal({ order, mode: 'pickup' })}
                        className="w-full sm:w-auto min-h-[50px] px-6 py-3 rounded-xl bg-[#2F6B1F] hover:bg-[#255718] text-white font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <QrCode className="w-5 h-5" />
                        <span>{t.transporter.scanPickup}</span>
                      </button>
                    )}

                    {order.status === 'collected' && (
                      <button
                        type="button"
                        onClick={() => setQrModal({ order, mode: 'deliver' })}
                        className="w-full sm:w-auto min-h-[50px] px-6 py-3 rounded-xl bg-[#1F7A7A] hover:bg-[#176161] text-white font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <QrCode className="w-5 h-5" />
                        <span>{t.transporter.scanDeliver}</span>
                      </button>
                    )}

                    {order.status === 'delivered' && (
                      <div className="inline-flex items-center gap-2 text-[#2F6B1F] font-bold text-base">
                        <CheckCircle2 className="w-5 h-5" />
                        <span>
                          {lang === 'ar'
                            ? 'تم التسليم — في انتظار تأكيد المشتري لتحرير الأجرة'
                            : 'Livrée — en attente de confirmation client pour libérer la rémunération'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Available Missions */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#0F1B3D]">
          {t.transporter.availableMissions} ({availableMissions.length})
        </h2>

        {availableMissions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-slate-500">
            {lang === 'ar'
              ? 'ما كايناش مهام جديدة دابا.'
              : 'Aucune nouvelle mission en attente pour le moment.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableMissions.map((order) => {
              const uniqueVillages = Array.from(
                new Set(order.allocations.map((a) => getVillageLabel(a.village, lang)))
              );
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono-num text-slate-500">
                        {order.reference} · {order.routeDistanceKm} {t.km}
                      </span>
                      <span className="text-xl font-extrabold text-[#1F7A7A] font-mono-num">
                        {order.transportCost.toFixed(2)} {t.currency}
                      </span>
                    </div>
                    <div className="text-lg font-extrabold text-[#0F1B3D]">
                      {PRODUCT_META[order.product].emoji} {getProductLabel(order.product, lang)} ·{' '}
                      <span className="font-mono-num">
                        {order.fulfilledKg} {t.kg}
                      </span>
                    </div>
                    <div className="text-sm text-slate-600">
                      {uniqueVillages.join(', ')} → {getCityLabel(order.destinationCity, lang)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => acceptTransportMission(order.id, activeTransporter.id)}
                    className="w-full min-h-[48px] rounded-xl bg-[#0F1B3D] hover:bg-[#192b5e] text-white font-bold text-base cursor-pointer"
                  >
                    {t.transporter.acceptMission}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Earnings History */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <h2 className="text-lg font-extrabold text-[#0F1B3D]">
          {t.transporter.earningsHistory}
        </h2>
        {completedHistory.length === 0 ? (
          <p className="text-slate-500 text-base">
            {lang === 'ar' ? 'مازال ما كاينة رحلات مكتملة.' : 'Aucune livraison finalisée.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {completedHistory.map((order) => (
              <div
                key={order.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-[#0F1B3D]">
                    {order.reference} · {getProductLabel(order.product, lang)} (
                    <span className="font-mono-num">
                      {order.fulfilledKg} {t.kg}
                    </span>
                    )
                  </div>
                  <div className="text-sm text-slate-500">
                    {getCityLabel(order.destinationCity, lang)} · {order.deliveryDate}
                  </div>
                </div>
                <div className="text-lg font-extrabold text-[#2F6B1F] font-mono-num">
                  +{order.transportCost.toFixed(2)} {t.currency}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Simulated QR Scanner Modal */}
      {qrModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#0F1B3D]">
                {t.transporter.qrModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setQrModal(null)}
                className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Viewfinder */}
            <div className="relative h-52 rounded-2xl bg-[#0F1B3D] overflow-hidden flex items-center justify-center border-2 border-[#1F7A7A]">
              <div className="w-36 h-36 border-2 border-dashed border-white/70 rounded-xl flex items-center justify-center">
                <QrCode className="w-20 h-20 text-white/90" />
              </div>
              <div className="qr-scan-beam absolute left-6 right-6 top-2 h-0.5 bg-[#2F6B1F] shadow-[0_0_12px_#4ade80]" />
            </div>

            <div className="text-center space-y-1">
              <div className="font-bold text-[#0F1B3D] font-mono-num">
                {qrModal.order.reference} · {qrModal.order.fulfilledKg} {t.kg}
              </div>
              <p className="text-sm text-slate-600">{t.transporter.qrScanning}</p>
            </div>

            <button
              type="button"
              onClick={handleConfirmQr}
              className="w-full min-h-[52px] rounded-2xl bg-[#2F6B1F] hover:bg-[#255718] text-white text-base font-bold cursor-pointer"
            >
              {t.transporter.qrConfirmBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

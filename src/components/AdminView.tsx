import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Settings,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  COPY,
  getCityLabel,
  getProductLabel,
  getStatusLabel,
  PRODUCT_META,
} from '../i18n/translations';
import { useAgriLink } from '../store/AgriLinkContext';
import { OrderStatus } from '../types';

export const AdminView: React.FC = () => {
  const {
    lang,
    setActiveRole,
    orders,
    settings,
    updateSettings,
    resolveDispute,
    resetDemoData,
  } = useAgriLink();

  const t = COPY[lang];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const [commissionRate, setCommissionRate] = useState(settings.commissionRate);
  const [minTransportFee, setMinTransportFee] = useState(settings.minTransportFee);
  const [transportRatePerKm, setTransportRatePerKm] = useState(settings.transportRatePerKm);
  const [savedNotice, setSavedNotice] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');

  const disputedOrders = orders.filter((o) => o.status === 'disputed');
  const filteredOrders =
    statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      commissionRate: Math.max(0, Math.min(25, Number(commissionRate))),
      minTransportFee: Math.max(0, Number(minTransportFee)),
      transportRatePerKm: Math.max(0.5, Number(transportRatePerKm)),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Header */}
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
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#0F1B3D]" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F1B3D]">
              {t.admin.title}
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            resetDemoData();
            setCommissionRate(5);
            setMinTransportFee(150);
            setTransportRatePerKm(4.5);
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-bold text-[#0F1B3D] inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t.admin.resetData}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editable Pricing Settings */}
        <form
          onSubmit={handleSaveSettings}
          className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm"
        >
          <h2 className="text-lg font-extrabold text-[#0F1B3D] flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#1F7A7A]" />
            <span>{t.admin.settingsTitle}</span>
          </h2>

          <div className="space-y-2">
            <label htmlFor="adm-comm" className="block text-sm font-bold text-slate-700">
              {t.admin.commissionLabel}
            </label>
            <input
              id="adm-comm"
              type="number"
              step={0.5}
              min={0}
              max={25}
              value={commissionRate}
              onChange={(e) => setCommissionRate(Number(e.target.value))}
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 font-bold font-mono-num"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="adm-min" className="block text-sm font-bold text-slate-700">
              {t.admin.minTransportLabel}
            </label>
            <input
              id="adm-min"
              type="number"
              step={10}
              min={0}
              value={minTransportFee}
              onChange={(e) => setMinTransportFee(Number(e.target.value))}
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 font-bold font-mono-num"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="adm-km" className="block text-sm font-bold text-slate-700">
              {t.admin.ratePerKmLabel}
            </label>
            <input
              id="adm-km"
              type="number"
              step={0.5}
              min={0.5}
              value={transportRatePerKm}
              onChange={(e) => setTransportRatePerKm(Number(e.target.value))}
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 font-bold font-mono-num"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#0F1B3D] hover:bg-[#192b5e] text-white font-bold cursor-pointer"
          >
            {t.admin.saveSettings}
          </button>

          {savedNotice && (
            <p className="text-sm font-bold text-[#2F6B1F]">
              {lang === 'ar' ? 'تم تحديث الإعدادات!' : 'Paramètres mis à jour !'}
            </p>
          )}
        </form>

        {/* Dispute Resolution */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#0F1B3D] flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            <span>
              {t.admin.disputesTitle} ({disputedOrders.length})
            </span>
          </h2>

          {disputedOrders.length === 0 ? (
            <p className="text-slate-500 text-base">{t.admin.noDisputes}</p>
          ) : (
            <div className="space-y-4">
              {disputedOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-red-200 bg-red-50/60 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold text-[#0F1B3D] font-mono-num">
                      {order.reference} · {order.totalPrice.toFixed(2)} {t.currency}
                    </div>
                    <div className="text-sm font-semibold text-red-800">
                      {order.disputeReason}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => resolveDispute(order.id, 'release_producers')}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#2F6B1F] text-white text-sm font-bold cursor-pointer"
                    >
                      {t.admin.resolveProducers}
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveDispute(order.id, 'refund_buyer')}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#0F1B3D] text-white text-sm font-bold cursor-pointer"
                    >
                      {t.admin.resolveRefund}
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveDispute(order.id, 'split_50_50')}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#1F7A7A] text-white text-sm font-bold cursor-pointer"
                    >
                      {t.admin.resolveSplit}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Orders Table */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-extrabold text-[#0F1B3D]">
            {t.admin.ordersTable} ({filteredOrders.length})
          </h2>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
            className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold"
          >
            <option value="all">{lang === 'ar' ? 'جميع الحالات' : 'Tous les statuts'}</option>
            {(
              [
                'paid_escrow',
                'collected',
                'delivered',
                'funds_released',
                'disputed',
              ] as OrderStatus[]
            ).map((s) => (
              <option key={s} value={s}>
                {getStatusLabel(s, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 px-3 text-start">Ref</th>
                <th className="py-3 px-3 text-start">{lang === 'ar' ? 'المشتري' : 'Client'}</th>
                <th className="py-3 px-3 text-start">{lang === 'ar' ? 'المنتوج' : 'Produit'}</th>
                <th className="py-3 px-3 text-start">{lang === 'ar' ? 'الكمية' : 'Volume'}</th>
                <th className="py-3 px-3 text-start">{lang === 'ar' ? 'الفلاحون' : 'Pool'}</th>
                <th className="py-3 px-3 text-start">{lang === 'ar' ? 'المبلغ' : 'Total'}</th>
                <th className="py-3 px-3 text-start">{lang === 'ar' ? 'الحالة' : 'Statut'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-3 font-mono-num font-bold text-[#0F1B3D]">
                    {order.reference}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-[#0F1B3D]">
                      {lang === 'ar' ? order.buyerNameAr : order.buyerNameFr}
                    </div>
                    <div className="text-xs text-slate-500">
                      {getCityLabel(order.destinationCity, lang)}
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    {PRODUCT_META[order.product].emoji} {getProductLabel(order.product, lang)}
                  </td>
                  <td className="py-3.5 px-3 font-mono-num font-semibold">
                    {order.fulfilledKg} {t.kg}
                  </td>
                  <td className="py-3.5 px-3 text-xs text-slate-600">
                    {order.allocations.map((a) => `${a.sellerName} (${a.allocatedKg}kg)`).join(', ')}
                  </td>
                  <td className="py-3.5 px-3 font-mono-num font-bold text-[#2F6B1F]">
                    {order.totalPrice.toFixed(2)} {t.currency}
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-[#1F7A7A]">
                    {getStatusLabel(order.status, lang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, SkipForward, X } from 'lucide-react';
import { getOffsetDate, SEED_FARMER_PROFILES, SEED_TRANSPORTERS } from '../data/seedData';
import { useAgriLink } from '../store/AgriLinkContext';
import { Order, SmartPoolProposal } from '../types';
import { buildSmartPoolProposal } from '../utils/smartPool';

interface DemoStepInfo {
  titleAr: string;
  titleFr: string;
  descAr: string;
  descFr: string;
}

const DEMO_STEPS: DemoStepInfo[] = [
  {
    titleAr: '1. الفلاح (IVR) ينشر عرض طماطم عبر الهاتف العادي',
    titleFr: '1. L’agriculteur (IVR) publie 400 kg de tomates par appel vocal',
    descAr: 'تم نشر عرض 400 كلغ من الطماطم عبر الخدمة الصوتية وتوصّل برسالة SMS.',
    descFr: 'Offre IVR de 400 kg publiée à 3.50 DH/kg et confirmée par SMS.',
  },
  {
    titleAr: '2. المشتري B2B كيدخل طلب 800 كلغ طماطم',
    titleFr: '2. Le Client B2B (Restaurant Dar Saada) saisit un besoin de 800 kg',
    descAr: 'مطعم دار السعادة ففاس كيقلب على 800 كلغ جودة B.',
    descFr: 'Demande créée pour livraison demain à Fès Ville, qualité minimale B.',
  },
  {
    titleAr: '3. محرك SmartPool كيجمع أحسن العروض',
    titleFr: '3. SmartPool compose le panier optimal (60% prix, 25% qualité, 15% proximité)',
    descAr: 'تم تجميع عروض عدة فلاحين (بما فيهم عرض IVR) وحساب النقل والعمولة 5%.',
    descFr: 'Plusieurs producteurs regroupés (noms masqués) avec calcul transport + commission.',
  },
  {
    titleAr: '4. تأكيد الطلب وحجز الفلوس مؤقتاً (Séquestre simulé)',
    titleFr: '4. Paiement simulé et blocage des fonds en séquestre',
    descAr: 'الطلب تسجل وتوصلات الإشعارات للفلاحين والمشتري.',
    descFr: 'Commande confirmée et fonds bloqués jusqu’à réception.',
  },
  {
    titleAr: '5. الناقل يقبل المهمة ويمسح QR الجمع',
    titleFr: '5. Le transporteur accepte et scanne le QR de collecte',
    descAr: 'كريم بنجلون قبل المهمة وجمع السلعة من الدواوير.',
    descFr: 'Lot collecté dans les villages de Fès-Meknès.',
  },
  {
    titleAr: '6. الناقل يمسح QR التسليم عند المشتري',
    titleFr: '6. Le transporteur scanne le QR de livraison',
    descAr: 'السلعة وصلات لفاس والمشتري توصل بإشعار WhatsApp.',
    descFr: 'Livraison effectuée à Fès, notification envoyée au client.',
  },
  {
    titleAr: '7. تأكيد الاستلام وتوزيع الفلوس أوتوماتيكياً',
    titleFr: '7. Réception confirmée — répartition automatique des fonds',
    descAr: 'تحرير مستحقات الفلاحين والناقل وعمولة AgriLink!',
    descFr: 'Fonds libérés automatiquement : Agriculteurs + Transporteur + AgriLink !',
  },
];

export const GuidedDemoOverlay: React.FC = () => {
  const {
    lang,
    isGuidedDemoOpen,
    setGuidedDemoOpen,
    setActiveRole,
    offers,
    settings,
    publishOffer,
    createAndPayOrder,
    acceptTransportMission,
    confirmQrPickup,
    confirmQrDelivery,
    confirmBuyerReception,
  } = useAgriLink();

  const [currentStep, setCurrentStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [demoSummaryText, setDemoSummaryText] = useState('');

  const proposalRef = useRef<SmartPoolProposal | null>(null);
  const orderRef = useRef<Order | null>(null);
  const executedStepRef = useRef<number>(-1);
  const offersRef = useRef(offers);
  offersRef.current = offers;

  // Reset when opened
  useEffect(() => {
    if (isGuidedDemoOpen) {
      setCurrentStep(0);
      setIsPaused(false);
      setDemoSummaryText('');
      proposalRef.current = null;
      orderRef.current = null;
      executedStepRef.current = -1;
    }
  }, [isGuidedDemoOpen]);

  // Execute action for currentStep
  useEffect(() => {
    if (!isGuidedDemoOpen) return;
    if (executedStepRef.current === currentStep) return;
    executedStepRef.current = currentStep;

    const ivrFarmer = SEED_FARMER_PROFILES[3];
    const transporter = SEED_TRANSPORTERS[0];

    if (currentStep === 0) {
      setActiveRole('farmer_ivr');
      const offer = publishOffer({
        sellerId: ivrFarmer.id,
        sellerName: ivrFarmer.name,
        sellerPhone: ivrFarmer.phone,
        village: ivrFarmer.village,
        product: 'tomatoes',
        quality: 'A',
        pricePerKg: 3.5,
        totalKg: 400,
        availableDate: getOffsetDate(0),
        source: 'ivr',
        isCooperative: false,
      });
      setDemoSummaryText(
        lang === 'ar'
          ? `تم نشر ${offer.totalKg} كلغ من الطماطم عبر IVR`
          : `Offre IVR créée : ${offer.totalKg} kg à ${offer.pricePerKg} DH/kg`
      );
    } else if (currentStep === 1) {
      setActiveRole('buyer');
      setDemoSummaryText(
        lang === 'ar' ? 'طلب 800 كلغ طماطم — فاس المدينة' : 'Besoin : 800 kg Tomates — Fès Ville'
      );
    } else if (currentStep === 2) {
      setActiveRole('buyer');
      const prop = buildSmartPoolProposal(
        {
          buyerId: 'buyer_1',
          product: 'tomatoes',
          quantityKg: 800,
          deliveryDate: getOffsetDate(1),
          destinationCity: 'fes',
          minQuality: 'B',
        },
        offersRef.current,
        settings
      );
      proposalRef.current = prop;
      setDemoSummaryText(
        lang === 'ar'
          ? `SmartPool جمع ${prop.farmersCount} منتجين — المجموع: ${prop.totalPrice.toFixed(2)} درهم`
          : `SmartPool : ${prop.farmersCount} producteurs regroupés · Total : ${prop.totalPrice.toFixed(2)} DH`
      );
    } else if (currentStep === 3) {
      setActiveRole('buyer');
      if (proposalRef.current && proposalRef.current.fulfilledKg > 0) {
        const ord = createAndPayOrder(proposalRef.current);
        orderRef.current = ord;
        setDemoSummaryText(
          lang === 'ar'
            ? `الطلب ${ord.reference} مدفوع (محجوز مؤقتاً)`
            : `Commande ${ord.reference} payée (séquestre simulé)`
        );
      }
    } else if (currentStep === 4) {
      setActiveRole('transporter');
      if (orderRef.current) {
        acceptTransportMission(orderRef.current.id, transporter.id);
        confirmQrPickup(orderRef.current.id);
        setDemoSummaryText(
          lang === 'ar'
            ? `الناقل جمع ${orderRef.current.fulfilledKg} كلغ (QR Collecte)`
            : `Collecte QR confirmée par ${transporter.name}`
        );
      }
    } else if (currentStep === 5) {
      setActiveRole('transporter');
      if (orderRef.current) {
        confirmQrDelivery(orderRef.current.id);
        setDemoSummaryText(
          lang === 'ar'
            ? `تم التسليم لفاس (QR Livraison)`
            : `Livraison QR confirmée à Fès Ville`
        );
      }
    } else if (currentStep === 6) {
      setActiveRole('buyer');
      if (orderRef.current) {
        confirmBuyerReception(orderRef.current.id);
        const ord = orderRef.current;
        setDemoSummaryText(
          lang === 'ar'
            ? `توزيع الفلوس: ${ord.merchandiseCost.toFixed(0)} درهم للفلاحين + ${ord.transportCost.toFixed(0)} درهم للناقل + ${ord.commissionAmount.toFixed(1)} درهم AgriLink`
            : `Fonds libérés : ${ord.merchandiseCost.toFixed(2)} DH Producteurs · ${ord.transportCost.toFixed(2)} DH Transport · ${ord.commissionAmount.toFixed(2)} DH AgriLink`
        );
      }
    }
  }, [currentStep, isGuidedDemoOpen]);

  // Auto-advance timer (2.8s per step unless paused or finished)
  useEffect(() => {
    if (!isGuidedDemoOpen || isPaused || currentStep >= DEMO_STEPS.length - 1) return;
    const timer = setTimeout(() => {
      setCurrentStep((s) => Math.min(DEMO_STEPS.length - 1, s + 1));
    }, 2800);
    return () => clearTimeout(timer);
  }, [isGuidedDemoOpen, isPaused, currentStep]);

  if (!isGuidedDemoOpen) return null;

  const info = DEMO_STEPS[currentStep];
  const isDone = currentStep === DEMO_STEPS.length - 1;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-3xl bg-[#0F1B3D] text-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-700 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#4ade80] font-mono-num">
              {lang === 'ar' ? 'عرض توضيحي آلي' : 'DÉMO GUIDÉE AUTOMATIQUE'} ·{' '}
              {currentStep + 1} / {DEMO_STEPS.length}
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold">
              {lang === 'ar' ? info.titleAr : info.titleFr}
            </h3>
            <p className="text-sm text-slate-300">
              {lang === 'ar' ? info.descAr : info.descFr}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setGuidedDemoOpen(false)}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close demo"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live execution feedback */}
        {demoSummaryText && (
          <div className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold text-[#a7f3d0] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{demoSummaryText}</span>
          </div>
        )}

        {/* Progress Bar */}
        <div className="grid grid-cols-7 gap-1.5">
          {DEMO_STEPS.map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-colors ${
                idx <= currentStep ? 'bg-[#4ade80]' : 'bg-white/20'
              }`}
            />
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {!isDone && (
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                className="min-h-[40px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                <span>
                  {isPaused
                    ? lang === 'ar'
                      ? 'متابعة'
                      : 'Reprendre'
                    : lang === 'ar'
                    ? 'إيقاف مؤقت'
                    : 'Pause'}
                </span>
              </button>
            )}

            {!isDone && (
              <button
                type="button"
                onClick={() => setCurrentStep((s) => Math.min(DEMO_STEPS.length - 1, s + 1))}
                className="min-h-[40px] px-4 rounded-xl bg-[#2F6B1F] hover:bg-[#3a8427] text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{lang === 'ar' ? 'الخطوة التالية' : 'Étape suivante'}</span>
                <SkipForward className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setGuidedDemoOpen(false)}
            className="min-h-[40px] px-4 rounded-xl bg-white text-[#0F1B3D] text-sm font-bold cursor-pointer"
          >
            {isDone
              ? lang === 'ar'
                ? 'إنهاء واستكشاف'
                : 'Terminer et explorer'
              : lang === 'ar'
              ? 'خروج'
              : 'Fermer'}
          </button>
        </div>
      </div>
    </div>
  );
};

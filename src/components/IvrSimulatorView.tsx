import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Delete,
  MessageSquare,
  Phone,
  PhoneOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getOffsetDate, SEED_FARMER_PROFILES } from '../data/seedData';
import { COPY, getProductLabel, PRODUCT_META } from '../i18n/translations';
import { useAgriLink } from '../store/AgriLinkContext';
import { Language, ProductId, QualityGrade } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';

type IvrScreenState =
  | 'lang_select'
  | 'main_menu'
  | 'sell_product'
  | 'sell_qty'
  | 'sell_days'
  | 'sell_confirm_pin'
  | 'sms_confirmed'
  | 'check_sales'
  | 'check_balance';

const IVR_PRODUCTS: Array<{ key: string; product: ProductId; defaultPrice: number; quality: QualityGrade }> = [
  { key: '1', product: 'tomatoes', defaultPrice: 3.6, quality: 'A' },
  { key: '2', product: 'potatoes', defaultPrice: 3.9, quality: 'A' },
  { key: '3', product: 'onions', defaultPrice: 3.0, quality: 'A' },
  { key: '4', product: 'carrots', defaultPrice: 3.3, quality: 'A' },
  { key: '5', product: 'peppers', defaultPrice: 5.2, quality: 'A' },
  { key: '6', product: 'clementines', defaultPrice: 4.9, quality: 'A' },
  { key: '7', product: 'tomatoes', defaultPrice: 3.2, quality: 'B' },
  { key: '8', product: 'potatoes', defaultPrice: 3.5, quality: 'B' },
  { key: '9', product: 'onions', defaultPrice: 2.7, quality: 'B' },
];

export const IvrSimulatorView: React.FC = () => {
  const { lang, setActiveRole, offers, orders, publishOffer } = useAgriLink();
  const t = COPY[lang];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const ivrFarmer = SEED_FARMER_PROFILES[3]; // Moulay Ahmed Alaoui - IVR

  const [ivrLang, setIvrLang] = useState<Language>(lang);
  const [screen, setScreen] = useState<IvrScreenState>('lang_select');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [inputBuffer, setInputBuffer] = useState('');

  const [selectedProd, setSelectedProd] = useState(IVR_PRODUCTS[0]);
  const [enteredKg, setEnteredKg] = useState<number>(300);
  const [enteredDays, setEnteredDays] = useState<number>(1);
  const [smsConfirmationText, setSmsConfirmationText] = useState<string>('');

  // Compute IVR farmer balance & sales
  const ivrFinancials = useMemo(() => {
    let escrow = 0;
    let released = 0;
    let salesCount = 0;

    for (const o of orders) {
      for (const a of o.allocations) {
        if (a.sellerId === ivrFarmer.id) {
          salesCount += 1;
          if (o.status === 'funds_released') released += a.subtotalMad;
          else escrow += a.subtotalMad;
        }
      }
    }
    const activeOffersCount = offers.filter(
      (of) => of.sellerId === ivrFarmer.id && of.remainingKg > 0
    ).length;

    return { escrow, released, salesCount, activeOffersCount };
  }, [orders, offers, ivrFarmer.id]);

  // Build dynamic voice prompt & screen text
  const promptData = useMemo(() => {
    const isAr = ivrLang === 'ar';

    switch (screen) {
      case 'lang_select':
        return {
          title: isAr ? 'مرحبا بكم في خدمة AgriLink الصوتية' : 'Bienvenue sur AgriLink Vocal (IVR)',
          lines: [
            '1 : الدارجة المغربية (Darija)',
            '2 : Français',
          ],
          speech: isAr
            ? 'مرحبا بكم في خدمة أجري لينك الصوتية. اضغط واحد للدارجة المغربية، أو اثنان للفرنسية.'
            : 'Bienvenue sur le service vocal AgriLink. Tapez 1 pour Darija, ou 2 pour Français.',
        };

      case 'main_menu':
        return {
          title: isAr ? 'القائمة الرئيسية' : 'Menu principal',
          lines: isAr
            ? ['1 : نبيع محصولي', '2 : نتبع مبيعاتي', '3 : نشوف رصيدي (الفلوس)']
            : ['1 : Vendre un produit', '2 : Suivre mes ventes', '3 : Consulter mon solde'],
          speech: isAr
            ? 'القائمة الرئيسية. اضغط واحد باش تبيع محصولك، اثنان باش تبع مبيعاتك، أو تلاتة باش تشوف رصيدك.'
            : 'Menu principal. Tapez 1 pour vendre un produit, 2 pour suivre vos ventes, ou 3 pour votre solde.',
        };

      case 'sell_product':
        return {
          title: isAr ? 'اختار المنتوج (من 1 إلى 9)' : 'Choisissez le produit (touches 1 à 9)',
          lines: IVR_PRODUCTS.map(
            (p) =>
              `${p.key} : ${getProductLabel(p.product, ivrLang)} (${p.quality} · ${p.defaultPrice} DH)`
          ),
          speech: isAr
            ? 'اختار المنتوج من واحد لتسعة: واحد مطيشة، جوج بطاطا، تلاتة بصلة، ربعة خيزو، خمسة فلفلة، ستة مندرين، أو سبعة لتسعة جودة B.'
            : 'Choisissez le produit de 1 à 9 : 1 tomates, 2 pommes de terre, 3 oignons, 4 carottes, 5 poivrons, 6 clémentines.',
        };

      case 'sell_qty':
        return {
          title: isAr ? 'دخل الكمية بالكيلو ثم اضغط #' : 'Entrez la quantité en kg puis #',
          lines: [
            `${PRODUCT_META[selectedProd.product].emoji} ${getProductLabel(selectedProd.product, ivrLang)} (${selectedProd.quality})`,
            isAr ? `المدخل دابا: ${inputBuffer || '___'} كلغ` : `Saisie actuelle : ${inputBuffer || '___'} kg`,
            isAr ? 'مثال: اكتب 300 ثم #' : 'Exemple : tapez 300 puis #',
          ],
          speech: isAr
            ? `اختاريتي ${getProductLabel(selectedProd.product, 'ar')}. دخل الكمية بالكيلو بأرقام الهاتف ثم اضغط على مربع.`
            : `Vous avez choisi ${getProductLabel(selectedProd.product, 'fr')}. Tapez la quantité en kilogrammes puis dièse.`,
        };

      case 'sell_days':
        return {
          title: isAr ? 'من بعد شحال من نهار غادي تكون واجدة؟ ثم #' : 'Disponible dans combien de jours ? puis #',
          lines: [
            isAr ? '0 = اليوم · 1 = غدا · 2 = بعد يومين' : '0 = Aujourd’hui · 1 = Demain · 2 = Dans 2 jours',
            isAr ? `الأيام المدخلة: ${inputBuffer || '_'} يوم` : `Jours saisis : ${inputBuffer || '_'} jour(s)`,
          ],
          speech: isAr
            ? 'بعد شحال من نهار غادي تكون السلعة واجدة؟ اضغط صفر لليوم أو واحد لغدا ثم اضغط مربع.'
            : 'Dans combien de jours la récolte sera disponible ? Tapez 0 pour aujourd’hui ou 1 pour demain puis dièse.',
        };

      case 'sell_confirm_pin': {
        const totalEst = (enteredKg * selectedProd.defaultPrice).toFixed(0);
        const dateStr = getOffsetDate(enteredDays);
        return {
          title: isAr ? 'ملخص العرض — دخل رمز PIN (4 أرقام) ثم #' : 'Récapitulatif — Entrez votre code PIN puis #',
          lines: [
            `${getProductLabel(selectedProd.product, ivrLang)} · ${enteredKg} kg · ${selectedProd.defaultPrice} DH/kg`,
            `${isAr ? 'التاريخ:' : 'Date :'} ${dateStr} · ~${totalEst} DH`,
            isAr ? `رمز PIN (مثال 1234): ${'*'.repeat(inputBuffer.length) || '____'}` : `Code PIN (ex: 1234) : ${'*'.repeat(inputBuffer.length) || '____'}`,
          ],
          speech: isAr
            ? `عندك ${enteredKg} كيلو من ${getProductLabel(selectedProd.product, 'ar')} بثمن ${selectedProd.defaultPrice} درهم للكيلو. لتأكيد النشر، دخل رمز بين ديال أربعة أرقام ثم مربع.`
            : `Récapitulatif : ${enteredKg} kilos de ${getProductLabel(selectedProd.product, 'fr')} à ${selectedProd.defaultPrice} dirhams le kilo. Tapez votre code PIN à 4 chiffres puis dièse pour confirmer.`,
        };
      }

      case 'sms_confirmed':
        return {
          title: isAr ? 'تم نشر العرض بنجاح!' : 'Offre publiée avec succès !',
          lines: [smsConfirmationText, isAr ? 'اضغط * للعودة للقائمة' : 'Tapez * pour revenir au menu'],
          speech: isAr
            ? 'شكراً! تم تسجيل عرضك بنجاح وصيفطنا ليك ميساج إس إم إس فيه التفاصيل.'
            : 'Merci ! Votre offre est publiée sur AgriLink. Vous venez de recevoir un SMS de confirmation.',
        };

      case 'check_sales':
        return {
          title: isAr ? 'تتبع المبيعات عبر IVR' : 'Suivi des ventes IVR',
          lines: isAr
            ? [
                `عروضك النشطة دابا: ${ivrFinancials.activeOffersCount}`,
                `الطلبات المحجوزة: ${ivrFinancials.salesCount}`,
                'اضغط * للرجوع',
              ]
            : [
                `Offres actives : ${ivrFinancials.activeOffersCount}`,
                `Commandes liées : ${ivrFinancials.salesCount}`,
                'Tapez * pour revenir',
              ],
          speech: isAr
            ? `عندك ${ivrFinancials.activeOffersCount} عروض نشطة في السوق، و ${ivrFinancials.salesCount} طلبات مرتبطة بك.`
            : `Vous avez ${ivrFinancials.activeOffersCount} offres actives sur le marché et ${ivrFinancials.salesCount} commandes en cours.`,
        };

      case 'check_balance':
        return {
          title: isAr ? 'رصيدك المالي' : 'Consultation du solde',
          lines: isAr
            ? [
                `الفلوس المحررة: ${ivrFinancials.released.toFixed(2)} درهم`,
                `الفلوس المحجوزة مؤقتاً: ${ivrFinancials.escrow.toFixed(2)} درهم`,
                'اضغط * للرجوع',
              ]
            : [
                `Solde libéré : ${ivrFinancials.released.toFixed(2)} DH`,
                `Fonds en séquestre : ${ivrFinancials.escrow.toFixed(2)} DH`,
                'Tapez * pour revenir',
              ],
          speech: isAr
            ? `رصيدك المتاح هو ${ivrFinancials.released.toFixed(0)} درهم، والفلوس لي فحجز الضمان هي ${ivrFinancials.escrow.toFixed(0)} درهم.`
            : `Votre solde libéré est de ${ivrFinancials.released.toFixed(0)} dirhams, et ${ivrFinancials.escrow.toFixed(0)} dirhams sont bloqués en séquestre.`,
        };
    }
  }, [screen, ivrLang, selectedProd, inputBuffer, enteredKg, enteredDays, smsConfirmationText, ivrFinancials]);

  // Trigger speech when screen changes
  useEffect(() => {
    if (voiceEnabled && promptData.speech) {
      speakText(promptData.speech, ivrLang);
    }
    return () => stopSpeaking();
  }, [screen, ivrLang, voiceEnabled]);

  const handleRestart = () => {
    setInputBuffer('');
    setSmsConfirmationText('');
    setScreen('lang_select');
  };

  const handleKeyPress = (key: string) => {
    if (key === '*') {
      setInputBuffer('');
      if (screen === 'main_menu' || screen === 'lang_select') {
        setScreen('lang_select');
      } else {
        setScreen('main_menu');
      }
      return;
    }

    if (screen === 'lang_select') {
      if (key === '1') {
        setIvrLang('ar');
        setScreen('main_menu');
      } else if (key === '2') {
        setIvrLang('fr');
        setScreen('main_menu');
      }
      return;
    }

    if (screen === 'main_menu') {
      if (key === '1') setScreen('sell_product');
      else if (key === '2') setScreen('check_sales');
      else if (key === '3') setScreen('check_balance');
      return;
    }

    if (screen === 'sell_product') {
      const found = IVR_PRODUCTS.find((p) => p.key === key);
      if (found) {
        setSelectedProd(found);
        setInputBuffer('');
        setScreen('sell_qty');
      }
      return;
    }

    if (screen === 'sell_qty') {
      if (key === '#') {
        const parsed = parseInt(inputBuffer || '300', 10);
        setEnteredKg(Math.max(20, Math.min(15000, isNaN(parsed) ? 300 : parsed)));
        setInputBuffer('');
        setScreen('sell_days');
      } else if (/^\d$/.test(key) && inputBuffer.length < 5) {
        setInputBuffer((prev) => prev + key);
      }
      return;
    }

    if (screen === 'sell_days') {
      if (key === '#') {
        const parsed = parseInt(inputBuffer || '1', 10);
        setEnteredDays(Math.max(0, Math.min(14, isNaN(parsed) ? 1 : parsed)));
        setInputBuffer('');
        setScreen('sell_confirm_pin');
      } else if (/^\d$/.test(key) && inputBuffer.length < 2) {
        setInputBuffer((prev) => prev + key);
      }
      return;
    }

    if (screen === 'sell_confirm_pin') {
      if (key === '#') {
        if (inputBuffer.length >= 4 || inputBuffer.length === 0) {
          const availDate = getOffsetDate(enteredDays);
          publishOffer({
            sellerId: ivrFarmer.id,
            sellerName: ivrFarmer.name,
            sellerPhone: ivrFarmer.phone,
            village: ivrFarmer.village,
            product: selectedProd.product,
            quality: selectedProd.quality,
            pricePerKg: selectedProd.defaultPrice,
            totalKg: enteredKg,
            availableDate: availDate,
            source: 'ivr',
            isCooperative: false,
          });
          const smsText =
            ivrLang === 'ar'
              ? `SMS AgriLink: تم نشر ${enteredKg} كلغ ${getProductLabel(selectedProd.product, 'ar')} (${selectedProd.defaultPrice} درهم/كلغ) ليوم ${availDate}.`
              : `SMS AgriLink : Offre publiée — ${enteredKg} kg ${getProductLabel(selectedProd.product, 'fr')} à ${selectedProd.defaultPrice} DH/kg pour le ${availDate}.`;
          setSmsConfirmationText(smsText);
          setInputBuffer('');
          setScreen('sms_confirmed');
        }
      } else if (/^\d$/.test(key) && inputBuffer.length < 4) {
        setInputBuffer((prev) => prev + key);
      }
    }
  };

  // Keyboard support for numeric keypad
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[0-9*#]$/.test(e.key)) {
        e.preventDefault();
        handleKeyPress(e.key);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleKeyPress('#');
      } else if (e.key === 'Backspace') {
        setInputBuffer((prev) => prev.slice(0, -1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const keypadButtons = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setActiveRole('home');
            }}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 cursor-pointer"
            aria-label={t.backHome}
          >
            <BackIcon className="w-5 h-5 text-[#0F1B3D]" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F1B3D]">
              {t.ivr.title}
            </h1>
            <p className="text-sm text-slate-600">{t.ivr.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speakText(promptData.speech, ivrLang)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1F7A7A]/10 border border-[#1F7A7A]/30 text-[#1F7A7A] font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
            <span>{t.listenBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (voiceEnabled) stopSpeaking();
              setVoiceEnabled(!voiceEnabled);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-semibold text-sm inline-flex items-center gap-2 cursor-pointer border ${
              voiceEnabled
                ? 'bg-[#2F6B1F] text-white border-[#2F6B1F]'
                : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{voiceEnabled ? t.ivr.voiceOn : t.ivr.voiceOff}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Feature Phone Hardware Mockup */}
        <div className="lg:col-span-5 flex justify-center">
          <div
            dir="ltr"
            className="w-full max-w-[340px] bg-[#0F1B3D] rounded-[40px] p-5 shadow-xl border-4 border-slate-700 text-white space-y-4"
          >
            {/* Speaker grille */}
            <div className="flex items-center justify-between px-2 text-xs text-slate-400">
              <span>AgriLink IVR · 2G</span>
              <span className="font-mono-num">05 35 00 11 22</span>
            </div>

            {/* LCD Screen */}
            <div
              dir={ivrLang === 'ar' ? 'rtl' : 'ltr'}
              className="bg-[#EAF4EA] text-[#0F1B3D] rounded-2xl p-4 min-h-[230px] border-2 border-[#2F6B1F]/40 flex flex-col justify-between gap-2"
            >
              <div className="space-y-1.5">
                <div className="text-sm font-extrabold text-[#2F6B1F] border-b border-[#2F6B1F]/20 pb-1">
                  {promptData.title}
                </div>
                <div className="space-y-1 text-xs sm:text-sm font-semibold leading-snug max-h-[160px] overflow-y-auto">
                  {promptData.lines.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>

              {screen === 'sms_confirmed' && (
                <div className="bg-white border border-[#2F6B1F] rounded-xl p-2.5 text-xs font-bold text-[#2F6B1F] flex items-start gap-2">
                  <MessageSquare className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{t.ivr.smsTitle}</span>
                </div>
              )}
            </div>

            {/* Call / Backspace / Hangup Controls */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleRestart}
                className="min-h-[44px] rounded-xl bg-[#2F6B1F] hover:bg-[#3a8427] text-white flex items-center justify-center gap-1 text-xs font-bold cursor-pointer"
                title={t.ivr.restartCall}
              >
                <Phone className="w-4 h-4" />
                <span>Call</span>
              </button>

              <button
                type="button"
                onClick={() => setInputBuffer((prev) => prev.slice(0, -1))}
                className="min-h-[44px] rounded-xl bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center cursor-pointer"
                aria-label="Backspace"
              >
                <Delete className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  handleRestart();
                }}
                className="min-h-[44px] rounded-xl bg-red-600 hover:bg-red-500 text-white flex items-center justify-center cursor-pointer"
                aria-label="Hang up"
              >
                <PhoneOff className="w-4 h-4" />
              </button>
            </div>

            {/* 12-Button Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              {keypadButtons.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleKeyPress(k)}
                  className="min-h-[50px] rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white text-xl font-extrabold font-mono-num border border-slate-600 transition-transform cursor-pointer"
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Synchronized Subtitles & Interactive Guide */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-sm">
            <div className="text-sm font-bold text-[#1F7A7A]">{t.ivr.subtitlesLabel}</div>
            <p className="text-lg font-bold text-[#0F1B3D] leading-relaxed">
              “{promptData.speech}”
            </p>
            <p className="text-sm text-slate-500 pt-1">{t.ivr.quickGuide}</p>
          </div>

          {/* Quick Helper Shortcuts for Evaluators */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0F1B3D]">
              {lang === 'ar'
                ? 'اختصارات سريعة للتجربة (بحال ضغطتي على التلفون)'
                : 'Raccourcis rapides pour tester le parcours IVR'}
            </h2>

            <div className="flex flex-wrap gap-2.5">
              {screen === 'lang_select' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleKeyPress('1')}
                    className="min-h-[44px] px-4 rounded-xl bg-[#2F6B1F] text-white font-bold cursor-pointer"
                  >
                    1 · الدارجة
                  </button>
                  <button
                    type="button"
                    onClick={() => handleKeyPress('2')}
                    className="min-h-[44px] px-4 rounded-xl bg-[#1F7A7A] text-white font-bold cursor-pointer"
                  >
                    2 · Français
                  </button>
                </>
              )}

              {screen === 'main_menu' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleKeyPress('1')}
                    className="min-h-[44px] px-4 rounded-xl bg-[#2F6B1F] text-white font-bold cursor-pointer"
                  >
                    1 · {ivrLang === 'ar' ? 'نبيع محصولي' : 'Vendre'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleKeyPress('2')}
                    className="min-h-[44px] px-4 rounded-xl bg-slate-100 text-[#0F1B3D] font-bold cursor-pointer"
                  >
                    2 · {ivrLang === 'ar' ? 'مبيعاتي' : 'Mes ventes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleKeyPress('3')}
                    className="min-h-[44px] px-4 rounded-xl bg-slate-100 text-[#0F1B3D] font-bold cursor-pointer"
                  >
                    3 · {ivrLang === 'ar' ? 'رصيدي' : 'Mon solde'}
                  </button>
                </>
              )}

              {screen === 'sell_qty' && (
                <button
                  type="button"
                  onClick={() => {
                    setEnteredKg(400);
                    setInputBuffer('');
                    setScreen('sell_days');
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#2F6B1F] text-white font-bold cursor-pointer"
                >
                  {ivrLang === 'ar' ? 'إدخال 400 كلغ + #' : 'Saisir 400 kg + #'}
                </button>
              )}

              {screen === 'sell_days' && (
                <button
                  type="button"
                  onClick={() => {
                    setEnteredDays(1);
                    setInputBuffer('');
                    setScreen('sell_confirm_pin');
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#2F6B1F] text-white font-bold cursor-pointer"
                >
                  {ivrLang === 'ar' ? 'غداً (1 يوم) + #' : 'Demain (1 jour) + #'}
                </button>
              )}

              {screen === 'sell_confirm_pin' && (
                <button
                  type="button"
                  onClick={() => {
                    setInputBuffer('1234');
                    setTimeout(() => handleKeyPress('#'), 50);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#2F6B1F] text-white font-bold cursor-pointer"
                >
                  {ivrLang === 'ar' ? 'تأكيد PIN (1234#)' : 'Valider PIN (1234#)'}
                </button>
              )}

              {screen === 'sms_confirmed' && (
                <button
                  type="button"
                  onClick={() => setActiveRole('home')}
                  className="min-h-[44px] px-4 rounded-xl bg-[#0F1B3D] text-white font-bold cursor-pointer"
                >
                  {lang === 'ar' ? 'شوف العرض في السوق المباشر' : 'Voir l’offre sur le marché'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

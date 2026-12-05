import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createSeedNotifications,
  createSeedOffers,
  createSeedOrders,
  INITIAL_SETTINGS,
  SEED_BUYERS,
  SEED_COOPERATIVE,
  SEED_FARMER_PROFILES,
  SEED_TRANSPORTERS,
} from '../data/seedData';
import { getProductLabel, getVillageLabel } from '../i18n/translations';
import {
  FarmerOffer,
  Language,
  NotificationLog,
  OfferSource,
  Order,
  PlatformSettings,
  ProductId,
  QualityGrade,
  SmartPoolProposal,
  UserRole,
  VillageId,
} from '../types';

const STORAGE_KEY = 'agrilink_mvp_state_v1';

interface PersistedState {
  offers: FarmerOffer[];
  orders: Order[];
  notifications: NotificationLog[];
  settings: PlatformSettings;
}

interface NewOfferInput {
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  village: VillageId;
  product: ProductId;
  quality: QualityGrade;
  pricePerKg: number;
  totalKg: number;
  availableDate: string;
  source: OfferSource;
  isCooperative?: boolean;
  cooperativeName?: string;
  cooperativeMembers?: number;
}

interface AgriLinkContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;

  offers: FarmerOffer[];
  orders: Order[];
  notifications: NotificationLog[];
  settings: PlatformSettings;

  activeBuyerId: string;
  setActiveBuyerId: (id: string) => void;
  activeFarmerId: string;
  setActiveFarmerId: (id: string) => void;
  activeTransporterId: string;
  setActiveTransporterId: (id: string) => void;

  isNotificationDrawerOpen: boolean;
  setNotificationDrawerOpen: (open: boolean) => void;

  isGuidedDemoOpen: boolean;
  setGuidedDemoOpen: (open: boolean) => void;

  publishOffer: (input: NewOfferInput) => FarmerOffer;
  createAndPayOrder: (proposal: SmartPoolProposal) => Order;
  acceptTransportMission: (orderId: string, transporterId: string) => void;
  confirmQrPickup: (orderId: string) => void;
  confirmQrDelivery: (orderId: string) => void;
  confirmBuyerReception: (orderId: string) => void;
  raiseDispute: (orderId: string, reason: string) => void;
  resolveDispute: (
    orderId: string,
    resolution: 'release_producers' | 'refund_buyer' | 'split_50_50'
  ) => void;
  updateSettings: (next: PlatformSettings) => void;
  resetDemoData: () => void;
  addNotification: (log: Omit<NotificationLog, 'id' | 'timestamp'>) => void;
}

const AgriLinkContext = createContext<AgriLinkContextValue | null>(null);

function loadInitialPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.offers) && Array.isArray(parsed.orders)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed
  }
  return {
    offers: createSeedOffers(),
    orders: createSeedOrders(),
    notifications: createSeedNotifications(),
    settings: INITIAL_SETTINGS,
  };
}

function nowTime(): string {
  return new Date().toLocaleTimeString('fr-MA', { hour: '2-digit', minute: '2-digit' });
}

export const AgriLinkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>('ar');
  const [activeRole, setActiveRole] = useState<UserRole>('home');

  const [state, setState] = useState<PersistedState>(() => loadInitialPersistedState());
  const [activeBuyerId, setActiveBuyerId] = useState<string>(SEED_BUYERS[0].id);
  const [activeFarmerId, setActiveFarmerId] = useState<string>(SEED_FARMER_PROFILES[0].id);
  const [activeTransporterId, setActiveTransporterId] = useState<string>(SEED_TRANSPORTERS[0].id);

  const [isNotificationDrawerOpen, setNotificationDrawerOpen] = useState(false);
  const [isGuidedDemoOpen, setGuidedDemoOpen] = useState(false);

  // Sync HTML dir/lang for RTL Arabic Darija & LTR French
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  // Persist to localStorage on every state update
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const setLang = (next: Language) => {
    setLangState(next);
  };

  const makeLog = (log: Omit<NotificationLog, 'id' | 'timestamp'>): NotificationLog => ({
    ...log,
    id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: nowTime(),
  });

  const addNotification = (log: Omit<NotificationLog, 'id' | 'timestamp'>) => {
    setState((prev) => ({
      ...prev,
      notifications: [makeLog(log), ...prev.notifications].slice(0, 60),
    }));
  };

  const publishOffer = (input: NewOfferInput): FarmerOffer => {
    const newOffer: FarmerOffer = {
      id: `off_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sellerId: input.sellerId,
      sellerName: input.sellerName,
      sellerPhone: input.sellerPhone,
      village: input.village,
      product: input.product,
      quality: input.quality,
      pricePerKg: input.pricePerKg,
      totalKg: input.totalKg,
      remainingKg: input.totalKg,
      availableDate: input.availableDate,
      source: input.source,
      isCooperative: Boolean(input.isCooperative),
      cooperativeName: input.cooperativeName,
      cooperativeMembers: input.cooperativeMembers,
      createdAt: new Date().toISOString(),
    };

    const prodAr = getProductLabel(input.product, 'ar');
    const prodFr = getProductLabel(input.product, 'fr');
    const villAr = getVillageLabel(input.village, 'ar');
    const villFr = getVillageLabel(input.village, 'fr');

    const log = makeLog({
      channel: input.source === 'ivr' ? 'SMS' : 'WhatsApp',
      recipientRole: input.isCooperative ? 'Coopérative' : 'Agriculteur',
      recipientLabel: input.sellerName,
      messageAr: `تم تسجيل عرضك (${input.totalKg} كلغ ${prodAr} بـ ${input.pricePerKg} درهم/كلغ - ${villAr}) ودخل فـ SmartPool.`,
      messageFr: `Offre enregistrée (${input.totalKg} kg ${prodFr} à ${input.pricePerKg} DH/kg - ${villFr}) et ajoutée au SmartPool.`,
    });

    setState((prev) => ({
      ...prev,
      offers: [newOffer, ...prev.offers],
      notifications: [log, ...prev.notifications].slice(0, 60),
    }));

    return newOffer;
  };

  const createAndPayOrder = (proposal: SmartPoolProposal): Order => {
    const buyer =
      SEED_BUYERS.find((b) => b.id === proposal.demand.buyerId) || SEED_BUYERS[0];
    const refNumber = `AGL-${Math.floor(2450 + Math.random() * 5000)}`;

    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      reference: refNumber,
      buyerId: buyer.id,
      buyerNameFr: buyer.nameFr,
      buyerNameAr: buyer.nameAr,
      product: proposal.demand.product,
      requestedKg: proposal.requestedKg,
      fulfilledKg: proposal.fulfilledKg,
      deliveryDate: proposal.demand.deliveryDate,
      destinationCity: proposal.demand.destinationCity,
      minQuality: proposal.demand.minQuality,
      status: 'paid_escrow',
      allocations: proposal.allocations,
      farmersCount: proposal.farmersCount,
      merchandiseCost: proposal.merchandiseCost,
      routeDistanceKm: proposal.routeDistanceKm,
      transportCost: proposal.transportCost,
      commissionRate: proposal.commissionRate,
      commissionAmount: proposal.commissionAmount,
      totalPrice: proposal.totalPrice,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString(),
    };

    const logs: NotificationLog[] = [
      makeLog({
        channel: 'WhatsApp',
        recipientRole: 'Client B2B',
        recipientLabel: buyer.nameFr,
        orderRef: refNumber,
        messageAr: `الطلب ${refNumber} مؤكد! تم حجز ${proposal.totalPrice.toFixed(2)} درهم مؤقتاً في انتظار التوصيل.`,
        messageFr: `Commande ${refNumber} confirmée ! ${proposal.totalPrice.toFixed(2)} DH bloqués en séquestre simulé.`,
      }),
      makeLog({
        channel: 'SMS',
        recipientRole: 'Producteurs',
        recipientLabel: `${proposal.farmersCount} producteur(s)`,
        orderRef: refNumber,
        messageAr: `بشارة! تم حجز ${proposal.fulfilledKg} كلغ من محصولكم للطلب ${refNumber}. جهزوا السلعة للناقل.`,
        messageFr: `Bonne nouvelle ! ${proposal.fulfilledKg} kg réservés pour la commande ${refNumber}. Préparez les lots pour collecte.`,
      }),
    ];

    setState((prev) => {
      // Deduct allocated quantities from offers
      const updatedOffers = prev.offers.map((offer) => {
        const match = proposal.allocations.find((a) => a.offerId === offer.id);
        if (!match) return offer;
        return {
          ...offer,
          remainingKg: Math.max(0, offer.remainingKg - match.allocatedKg),
        };
      });

      return {
        ...prev,
        offers: updatedOffers,
        orders: [newOrder, ...prev.orders],
        notifications: [...logs, ...prev.notifications].slice(0, 60),
      };
    });

    return newOrder;
  };

  const acceptTransportMission = (orderId: string, transporterId: string) => {
    const transporter =
      SEED_TRANSPORTERS.find((t) => t.id === transporterId) || SEED_TRANSPORTERS[0];

    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;

      const log = makeLog({
        channel: 'WhatsApp',
        recipientRole: 'Transporteur & Client',
        recipientLabel: transporter.name,
        orderRef: target.reference,
        messageAr: `الناقل ${transporter.name} قبل مهمة جمع وتوصيل الطلب ${target.reference}.`,
        messageFr: `Le transporteur ${transporter.name} a accepté la mission ${target.reference}.`,
      });

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                transporterId: transporter.id,
                transporterName: transporter.name,
                updatedAt: new Date().toISOString(),
              }
            : o
        ),
        notifications: [log, ...prev.notifications].slice(0, 60),
      };
    });
  };

  const confirmQrPickup = (orderId: string) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;

      const log = makeLog({
        channel: 'SMS',
        recipientRole: 'Client & Producteurs',
        recipientLabel: target.buyerNameFr,
        orderRef: target.reference,
        messageAr: `تم مسح QR وجمع السلعة (${target.fulfilledKg} كلغ) للطلب ${target.reference}. الناقل في الطريق!`,
        messageFr: `QR scanné : ${target.fulfilledKg} kg collectés pour ${target.reference}. En route vers la livraison !`,
      });

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'collected', updatedAt: new Date().toISOString() }
            : o
        ),
        notifications: [log, ...prev.notifications].slice(0, 60),
      };
    });
  };

  const confirmQrDelivery = (orderId: string) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;

      const log = makeLog({
        channel: 'WhatsApp',
        recipientRole: 'Client B2B',
        recipientLabel: target.buyerNameFr,
        orderRef: target.reference,
        messageAr: `وصلات شحنة ${target.reference}! المرجو تأكيد الاستلام لتحرير الفلوس للفلاحين والناقل.`,
        messageFr: `Commande ${target.reference} livrée ! Veuillez confirmer la réception pour libérer les fonds.`,
      });

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'delivered', updatedAt: new Date().toISOString() }
            : o
        ),
        notifications: [log, ...prev.notifications].slice(0, 60),
      };
    });
  };

  const confirmBuyerReception = (orderId: string) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;

      const logs: NotificationLog[] = [
        makeLog({
          channel: 'SMS',
          recipientRole: 'Producteurs',
          recipientLabel: `${target.farmersCount} producteur(s)`,
          orderRef: target.reference,
          messageAr: `مبروك! أكد المشتري استلام ${target.reference}. تم تحرير ${target.merchandiseCost.toFixed(2)} درهم لرصيدكم.`,
          messageFr: `Réception confirmée pour ${target.reference} ! ${target.merchandiseCost.toFixed(2)} DH libérés aux producteurs.`,
        }),
        makeLog({
          channel: 'WhatsApp',
          recipientRole: 'Transporteur',
          recipientLabel: target.transporterName || 'Transporteur',
          orderRef: target.reference,
          messageAr: `تم تحرير أجرة النقل (${target.transportCost.toFixed(2)} درهم) للطلب ${target.reference}.`,
          messageFr: `Rémunération transport (${target.transportCost.toFixed(2)} DH) libérée pour ${target.reference}.`,
        }),
      ];

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'funds_released', updatedAt: new Date().toISOString() }
            : o
        ),
        notifications: [...logs, ...prev.notifications].slice(0, 60),
      };
    });
  };

  const raiseDispute = (orderId: string, reason: string) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;

      const log = makeLog({
        channel: 'WhatsApp',
        recipientRole: 'Admin & Support',
        recipientLabel: 'Équipe AgriLink',
        orderRef: target.reference,
        messageAr: `تم فتح نزاع حول الطلب ${target.reference}: ${reason}. الفلوس مازالة محجوزة حتى الحل.`,
        messageFr: `Litige ouvert sur ${target.reference} : ${reason}. Fonds maintenus bloqués jusqu’à arbitrage.`,
      });

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'disputed',
                disputeReason: reason,
                updatedAt: new Date().toISOString(),
              }
            : o
        ),
        notifications: [log, ...prev.notifications].slice(0, 60),
      };
    });
  };

  const resolveDispute = (
    orderId: string,
    resolution: 'release_producers' | 'refund_buyer' | 'split_50_50'
  ) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;

      const resTextAr =
        resolution === 'release_producers'
          ? 'تحرير الفلوس للفلاحين والناقل'
          : resolution === 'refund_buyer'
          ? 'إرجاع المبلغ للمشتري'
          : 'تقسيم المبلغ 50/50';
      const resTextFr =
        resolution === 'release_producers'
          ? 'Fonds libérés aux producteurs & transporteur'
          : resolution === 'refund_buyer'
          ? 'Remboursement intégral à l’acheteur'
          : 'Partage équitable 50 / 50';

      const log = makeLog({
        channel: 'SMS',
        recipientRole: 'Toutes parties',
        recipientLabel: target.reference,
        orderRef: target.reference,
        messageAr: `تم حل النزاع للطلب ${target.reference}: ${resTextAr}.`,
        messageFr: `Litige ${target.reference} résolu par l’admin : ${resTextFr}.`,
      });

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'funds_released',
                disputeResolution: resolution,
                updatedAt: new Date().toISOString(),
              }
            : o
        ),
        notifications: [log, ...prev.notifications].slice(0, 60),
      };
    });
  };

  const updateSettings = (next: PlatformSettings) => {
    setState((prev) => ({
      ...prev,
      settings: next,
    }));
  };

  const resetDemoData = () => {
    const fresh: PersistedState = {
      offers: createSeedOffers(),
      orders: createSeedOrders(),
      notifications: createSeedNotifications(),
      settings: INITIAL_SETTINGS,
    };
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
  };

  return (
    <AgriLinkContext.Provider
      value={{
        lang,
        setLang,
        activeRole,
        setActiveRole,
        offers: state.offers,
        orders: state.orders,
        notifications: state.notifications,
        settings: state.settings,
        activeBuyerId,
        setActiveBuyerId,
        activeFarmerId,
        setActiveFarmerId,
        activeTransporterId,
        setActiveTransporterId,
        isNotificationDrawerOpen,
        setNotificationDrawerOpen,
        isGuidedDemoOpen,
        setGuidedDemoOpen,
        publishOffer,
        createAndPayOrder,
        acceptTransportMission,
        confirmQrPickup,
        confirmQrDelivery,
        confirmBuyerReception,
        raiseDispute,
        resolveDispute,
        updateSettings,
        resetDemoData,
        addNotification,
      }}
    >
      {children}
    </AgriLinkContext.Provider>
  );
};

export function useAgriLink(): AgriLinkContextValue {
  const ctx = useContext(AgriLinkContext);
  if (!ctx) {
    throw new Error('useAgriLink must be used inside AgriLinkProvider');
  }
  return ctx;
}

export { SEED_BUYERS, SEED_COOPERATIVE, SEED_FARMER_PROFILES, SEED_TRANSPORTERS };

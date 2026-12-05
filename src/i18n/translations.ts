import {
  DestinationCityId,
  Language,
  OrderStatus,
  ProductId,
  QualityGrade,
  VillageId,
} from '../types';

export const PRODUCT_META: Record<
  ProductId,
  { ar: string; fr: string; ivrKey: number; typicalPrice: string; emoji: string }
> = {
  tomatoes: {
    ar: 'مطيشة (طماطم)',
    fr: 'Tomates',
    ivrKey: 1,
    typicalPrice: '3.2 - 4.8',
    emoji: '🍅',
  },
  potatoes: {
    ar: 'بطاطا (بطاطس)',
    fr: 'Pommes de terre',
    ivrKey: 2,
    typicalPrice: '3.5 - 5.0',
    emoji: '🥔',
  },
  onions: {
    ar: 'بصلة (بصل)',
    fr: 'Oignons',
    ivrKey: 3,
    typicalPrice: '2.8 - 4.2',
    emoji: '🧅',
  },
  carrots: {
    ar: 'خيزو (جزر)',
    fr: 'Carottes',
    ivrKey: 4,
    typicalPrice: '3.0 - 4.5',
    emoji: '🥕',
  },
  peppers: {
    ar: 'فلفلة (فلفل)',
    fr: 'Poivrons',
    ivrKey: 5,
    typicalPrice: '4.8 - 6.8',
    emoji: '🫑',
  },
  clementines: {
    ar: 'مندرين (كليمانتين)',
    fr: 'Clémentines',
    ivrKey: 6,
    typicalPrice: '4.5 - 6.5',
    emoji: '🍊',
  },
};

export const VILLAGE_LABELS: Record<VillageId, { ar: string; fr: string }> = {
  sefrou: { ar: 'صفرو', fr: 'Sefrou' },
  el_hajeb: { ar: 'الحاجب', fr: 'El Hajeb' },
  immouzer: { ar: 'إيموزار كندر', fr: 'Immouzer Kandar' },
  ain_taoujdate: { ar: 'عين تاوجطات', fr: 'Ain Taoujdate' },
  moulay_idriss: { ar: 'مولاي إدريس زرهون', fr: 'Moulay Idriss Zerhoun' },
  boufekrane: { ar: 'بوفكران', fr: 'Boufekrane' },
  meknes_periph: { ar: 'ضواحي مكناس', fr: 'Meknès Périphérie' },
  fes_saiss: { ar: 'فاس سايس', fr: 'Fès Saïss' },
  ribate_el_kheir: { ar: 'رباط الخير', fr: 'Ribate El Kheir' },
  azrou: { ar: 'أزرو', fr: 'Azrou' },
};

export const CITY_LABELS: Record<DestinationCityId, { ar: string; fr: string }> = {
  fes: { ar: 'فاس المدينة', fr: 'Fès Ville' },
  meknes: { ar: 'مكناس المدينة', fr: 'Meknès Ville' },
  sefrou: { ar: 'صفرو', fr: 'Sefrou' },
  ifrane: { ar: 'إفران', fr: 'Ifrane' },
};

export const QUALITY_LABELS: Record<QualityGrade, { ar: string; fr: string }> = {
  A: { ar: 'ممتازة (A)', fr: 'Qualité A (Extra)' },
  B: { ar: 'جيدة (B)', fr: 'Qualité B (Standard)' },
  C: { ar: 'اقتصادية (C)', fr: 'Qualité C (Éco)' },
};

export const STATUS_LABELS: Record<OrderStatus, { ar: string; fr: string }> = {
  created: { ar: 'تم إنشاء الطلب', fr: 'Créée' },
  paid_escrow: { ar: 'مدفوعة (الفلوس محجوزة)', fr: 'Payée (fonds bloqués)' },
  collected: { ar: 'تجمعات عند الناقل', fr: 'Collectée' },
  delivered: { ar: 'وصلات للمشتري', fr: 'Livrée' },
  confirmed: { ar: 'مؤكدة من المشتري', fr: 'Confirmée' },
  funds_released: { ar: 'الفلوس تفرقات وتحررات', fr: 'Fonds libérés' },
  disputed: { ar: 'كاين نزاع / مشكل', fr: 'Litige' },
};

export function getProductLabel(id: ProductId, lang: Language): string {
  return PRODUCT_META[id][lang];
}

export function getVillageLabel(id: VillageId, lang: Language): string {
  return VILLAGE_LABELS[id][lang];
}

export function getCityLabel(id: DestinationCityId, lang: Language): string {
  return CITY_LABELS[id][lang];
}

export function getStatusLabel(status: OrderStatus, lang: Language): string {
  return STATUS_LABELS[status][lang];
}

export const COPY = {
  ar: {
    prototypeBanner: 'نموذج تجريبي — المكالمات والأداء محاكاة فقط (Prototype)',
    brandTagline: 'من الفلاح ديريكت للمشتري بلا وسطاء — جهة فاس مكناس',
    navHome: 'الرئيسية',
    navNotifications: 'سجل الرسائل',
    navAdmin: 'الإدارة',
    langSwitch: 'Français',
    launchGuidedDemo: 'شغّل العرض التوضيحي المباشر',
    guidedDemoShort: 'عرض تجريبي',
    currency: 'درهم',
    kg: 'كيلو',
    km: 'كلم',
    listenBtn: 'سمع الصوت',
    stopBtn: 'حبّس الصوت',
    backHome: 'رجع للرئيسية',

    heroTitle: 'سوق فلاحي مباشر كيجمع صغار الفلاحين مع كبار المشترين',
    heroSubtitle:
      'بلا وسطاء. تقنية SmartPool كتجمع عروض الفلاحين والتعاونيات فطلب واحد، مع نقل مضمون وحجز الفلوس (تحت الضمان المؤقت المحاكى) حتى يوصل المنتوج وتأكد الاستلام.',
    chooseRoleTitle: 'اختار الدور ديالك باش تجرب المنصة',
    activeOffersCount: 'عروض فلاحية متوفرة دابا',
    activeOrdersCount: 'طلبات جارية',
    regionFocus: 'فاس - مكناس',

    roles: {
      buyer: {
        title: 'مشتري B2B',
        subtitle: 'مطعم، فندق أو تاجر جملة — اطلب الكمية لي خاصاك ف 3 مراحل',
        cta: 'ندير طلب شراء',
      },
      farmerApp: {
        title: 'فلاح بالهاتف الذكي',
        subtitle: 'عرض المحصول ديالك ف 3 خطوات وتبع مبيعاتك وفلوسك',
        cta: 'نبيع محصولي',
      },
      farmerIvr: {
        title: 'فلاح بلا أنترنت (IVR)',
        subtitle: 'محاكي المكالمة الصوتية بالكلافيي ديال التلفون العادي',
        cta: 'نجرّب المكالمة',
      },
      cooperative: {
        title: 'تعاونية فلاحية',
        subtitle: 'نشر عرض جماعي كبير باسم أعضاء التعاونية',
        cta: 'إدارة التعاونية',
      },
      transporter: {
        title: 'ناقل البضائع',
        subtitle: 'توصيل الطلبات، مسح رمز QR عند الجمع والتسليم، وأرباحك',
        cta: 'نشوف المهام',
      },
    },

    buyer: {
      title: 'فضاء المشتري المحترف (B2B)',
      profileLabel: 'الحساب المشغل:',
      step1: '1. شنو محتاج؟',
      step2: '2. عرض SmartPool',
      step3: '3. الدفع والتتبع',
      product: 'المنتوج الفلاحي',
      quantity: 'الكمية المطلوبة (كلغ)',
      deliveryDate: 'تاريخ التسليم المطلوب',
      region: 'مدينة التسليم (فاس-مكناس)',
      quality: 'الجودة المطلوبة',
      findSmartPool: 'قلب فـ SmartPool على أحسن تجميعة',
      poolTitle: 'اقتراح SmartPool المجمّع',
      poolPrivacyNote: 'لحماية التفاوض المباشر، أسماء الفلاحين كتبقى مخفية وكيظهر غير عدد المنتجين المشاركين.',
      farmersInvolved: 'عدد الفلاحين/التعاونيات المشاركين',
      merchandiseCost: 'ثمن السلعة الصافي',
      transportCost: 'مصاريف النقل',
      commissionCost: 'عمولة AgriLink',
      totalToPay: 'المجموع الإجمالي للأداء',
      partialWarning: 'تنبيه: الكمية المتوفرة دابا فالسوق هي فقط',
      noOffersError: 'ما كايناش عروض كافية لهاد المنتوج والتاريخ والجودة. جرّب تاريخ أبعد أو جودة B/C.',
      confirmAndPay: 'تأكيد الطلب والأداء (محاكاة حجز الفلوس)',
      escrowNotice: 'محاكاة حجز الفلوس (Séquestre): الفلوس كيتحبسو مؤقتاً حتى تأكد بلي السلعة وصلات مزيانة.',
      myOrders: 'تتبع طلباتي',
      confirmReception: 'تأكيد الاستلام وتحرير الفلوس',
      reportDispute: 'تبليغ عن مشكل (نزاع)',
      disputePlaceholder: 'شنو المشكل لي وقع فالتسليم؟',
      submitDispute: 'إرسال المشكل للإدارة',
      payoutSplitTitle: 'توزيع الفلوس أوتوماتيكياً بعد التأكيد',
      toProducers: 'للفلاحين والتعاونيات',
      toTransporter: 'للناقل',
      toAgriLink: 'عمولة المنصة',
    },

    farmer: {
      title: 'فضاء الفلاح (الهاتف الذكي)',
      selectFarmer: 'الحساب التجريبي:',
      tabSell: 'نبيع محصولي',
      tabMoney: 'مبيعاتي وفلوسي',
      step1: '1. المنتوج والثمن',
      step2: '2. الكمية (كيلو)',
      step3: '3. التاريخ والمنطقة',
      chooseProduct: 'اختار المنتوج',
      chooseQuality: 'الجودة',
      pricePerKg: 'الثمن للكيلو (درهم)',
      suggestedPrice: 'الثمن السوقي المقترح:',
      next: 'التالي',
      prev: 'رجوع',
      publishOffer: 'نشر العرض دابا',
      offerPublished: 'تم نشر العرض بنجاح! غادي يدخل فحسابات SmartPool دابا.',
      village: 'الدوار / المنطقة',
      availableDate: 'تاريخ توفر السلعة',
      myActiveOffers: 'عروضي المعروضة دابا',
      pendingEscrow: 'فلوس محجوزة (تحت الضمان المؤقت)',
      releasedBalance: 'الرصيد المتاح للسحب',
      withdrawBtn: 'طلب تحويل بنكي (محاكاة)',
      withdrawSuccess: 'تم تسجيل طلب التحويل المحاكى بنجاح!',
      sourceIvr: 'منشور عبر المكالمة (IVR)',
      sourceApp: 'منشور عبر التطبيق',
      listenSummary:
        'مرحبا بك في فضاء الفلاح. هنا تقدر تبيع محصولك ف تلاتة خطوات بسيطة: اختار المنتوج والثمن، دخل الكمية بالكيلو، وحدد النهار والمنطقة باش يشوفوك كبار المشترين.',
    },

    coop: {
      title: 'فضاء التعاونية الفلاحية',
      badge: 'تعاونية',
      membersLabel: 'عدد الأعضاء المساهمين',
      publishBulk: 'نشر عرض جماعي للتعاونية',
      subtitle: 'جمعو إنتاج المنخرطين فكمية كبيرة باش تجلبو كبار المشترين والفنادق.',
      activeCoopOffers: 'عروض التعاونيات النشطة',
      listenSummary:
        'مرحبا بكم في فضاء التعاونية. هنا يمكن للتعاونية نشر عرض جماعي بكمية كبيرة وعدد الأعضاء المساهمين.',
    },

    ivr: {
      title: 'محاكي الخدمة الصوتية للفلاح بلا أنترنت (IVR)',
      subtitle: 'تلفون عادي بكلافيي رقمية وصوت موجه بالدارجة أو الفرنسية',
      voiceOn: 'الصوت مفعّل',
      voiceOff: 'الصوت صامت',
      restartCall: 'إعادة الاتصال (*0)',
      smsTitle: 'رسالة SMS وصلات للهاتف',
      subtitlesLabel: 'الترجمة النصية للصوت:',
      quickGuide: 'استعمل الأرقام فالتلفون أو الكلافيي ديال الحاسوب. زر # للتأكيد و * للرجوع.',
    },

    transporter: {
      title: 'فضاء الناقل الشريك',
      selectProfile: 'الناقل:',
      availableMissions: 'مهام متوفرة للجمع والتوصيل',
      activeMissions: 'مهامي الجارية',
      earningsHistory: 'سجل الأرباح والمهام المكتملة',
      acceptMission: 'قبول المهمة',
      scanPickup: 'مسح QR عند الجمع (محاكاة)',
      scanDeliver: 'مسح QR عند التسليم (محاكاة)',
      pickupPoints: 'نقط الجمع (الدواوير):',
      deliverTo: 'التوصيل إلى:',
      totalWeight: 'الوزن الإجمالي:',
      payout: 'أجرة النقل:',
      qrModalTitle: 'محاكي قارئ QR',
      qrScanning: 'وجّه الكاميرا نحو رمز الشحنة...',
      qrConfirmBtn: 'تأكيد مسح الرمز الآن',
      totalReleased: 'الأرباح المحررة',
      totalPending: 'أرباح قيد التوصيل',
    },

    admin: {
      title: 'لوحة الإدارة والوساطة',
      ordersTable: 'جدول جميع الطلبات',
      settingsTitle: 'إعدادات الأثمنة والعمولة',
      commissionLabel: 'عمولة AgriLink (%)',
      minTransportLabel: 'أقل تعريفة للنقل (درهم)',
      ratePerKmLabel: 'ثمن الكيلومتر الواحد (درهم/كلم)',
      saveSettings: 'حفظ الإعدادات',
      disputesTitle: 'حل النزاعات المفتوحة',
      noDisputes: 'ما كاين حتى نزاع مفتوح دابا.',
      resolveProducers: 'تحرير الفلوس للفلاحين والناقل',
      resolveRefund: 'إرجاع الفلوس للمشتري',
      resolveSplit: 'تقسيم 50/50',
      resetData: 'إعادة تهيئة بيانات العرض',
    },

    notifications: {
      title: 'سجل الإشعارات (SMS و WhatsApp محاكاة)',
      empty: 'مازال ما كاين إشعارات.',
      close: 'إغلاق',
    },

    marketplaceOffersTitle: 'السوق المباشر — العروض الفلاحية المتوفرة',
  },

  fr: {
    prototypeBanner: 'Prototype — appels et paiements simulés',
    brandTagline: 'Du petit agriculteur à l’acheteur B2B sans intermédiaires — Fès-Meknès',
    navHome: 'Accueil',
    navNotifications: 'Journal SMS/WA',
    navAdmin: 'Admin',
    langSwitch: 'الدارجة',
    launchGuidedDemo: 'Lancer la démo guidée',
    guidedDemoShort: 'Démo guidée',
    currency: 'DH',
    kg: 'kg',
    km: 'km',
    listenBtn: 'Écouter',
    stopBtn: 'Arrêter',
    backHome: 'Retour accueil',

    heroTitle: 'La place de marché B2B directe entre petits agriculteurs et gros acheteurs',
    heroSubtitle:
      'Sans intermédiaires. Notre moteur SmartPool regroupe les petites récoltes de Fès-Meknès pour honorer vos volumes, avec transport suivi et séquestre simulé jusqu’à confirmation de livraison.',
    chooseRoleTitle: 'Choisissez un profil pour explorer le parcours complet',
    activeOffersCount: 'offres agricoles actives',
    activeOrdersCount: 'commandes en cours',
    regionFocus: 'Fès-Meknès',

    roles: {
      buyer: {
        title: 'Client B2B',
        subtitle: 'Restaurant, hôtel ou grossiste — commandez en 3 étapes simples',
        cta: 'Passer un besoin',
      },
      farmerApp: {
        title: 'Agriculteur (Smartphone)',
        subtitle: 'Publiez une offre en 3 étapes et suivez vos ventes et revenus',
        cta: 'Vendre ma récolte',
      },
      farmerIvr: {
        title: 'Agriculteur (Sans smartphone)',
        subtitle: 'Simulateur d’appel vocal IVR avec clavier téléphonique et SMS',
        cta: 'Ouvrir le simulateur IVR',
      },
      cooperative: {
        title: 'Coopérative',
        subtitle: 'Publiez une offre groupée de grand volume avec vos membres',
        cta: 'Espace Coopérative',
      },
      transporter: {
        title: 'Transporteur',
        subtitle: 'Acceptez des missions, scannez les QR de collecte/livraison et encaissez',
        cta: 'Voir les missions',
      },
    },

    buyer: {
      title: 'Espace Client B2B',
      profileLabel: 'Profil acheteur :',
      step1: '1. Votre besoin',
      step2: '2. Proposition SmartPool',
      step3: '3. Paiement & Suivi',
      product: 'Produit recherché',
      quantity: 'Quantité souhaitée (kg)',
      deliveryDate: 'Date de livraison',
      region: 'Ville de livraison (Fès-Meknès)',
      quality: 'Qualité souhaitée',
      findSmartPool: 'Calculer la proposition SmartPool',
      poolTitle: 'Proposition SmartPool optimisée',
      poolPrivacyNote: 'Pour garantir un marché direct équitable, l’identité individuelle des agriculteurs reste masquée.',
      farmersInvolved: 'Producteurs regroupés',
      merchandiseCost: 'Coût marchandise',
      transportCost: 'Coût transport',
      commissionCost: 'Commission AgriLink',
      totalToPay: 'Total à payer (séquestre simulé)',
      partialWarning: 'Quantité partielle : le stock total compatible disponible est de',
      noOffersError: 'Aucune offre compatible pour ce produit, date et qualité. Essayez une date ultérieure ou qualité B/C.',
      confirmAndPay: 'Confirmer et payer (simulation)',
      escrowNotice: 'Séquestre simulé AgriLink : les fonds restent bloqués jusqu’à votre confirmation de réception.',
      myOrders: 'Suivi de mes commandes',
      confirmReception: 'Confirmer la réception',
      reportDispute: 'Signaler un litige',
      disputePlaceholder: 'Décrivez le problème constaté à la livraison...',
      submitDispute: 'Envoyer le litige',
      payoutSplitTitle: 'Répartition automatique des fonds à la confirmation',
      toProducers: 'Agriculteurs & Coopératives',
      toTransporter: 'Transporteur',
      toAgriLink: 'Commission AgriLink',
    },

    farmer: {
      title: 'Espace Agriculteur (Smartphone)',
      selectFarmer: 'Profil agriculteur :',
      tabSell: 'Je vends',
      tabMoney: 'Mes ventes et mon argent',
      step1: '1. Produit & Prix',
      step2: '2. Quantité (kg)',
      step3: '3. Date & Village',
      chooseProduct: 'Choisissez le produit',
      chooseQuality: 'Qualité',
      pricePerKg: 'Prix souhaité (DH / kg)',
      suggestedPrice: 'Fourchette conseillée :',
      next: 'Suivant',
      prev: 'Précédent',
      publishOffer: 'Publier mon offre',
      offerPublished: 'Offre publiée ! Elle est maintenant disponible dans SmartPool.',
      village: 'Village / Commune',
      availableDate: 'Disponible à partir du',
      myActiveOffers: 'Mes offres actives sur le marché',
      pendingEscrow: 'Fonds bloqués (en séquestre simulé)',
      releasedBalance: 'Solde disponible (libéré)',
      withdrawBtn: 'Simuler un virement Mobile/Banque',
      withdrawSuccess: 'Demande de versement simulée enregistrée !',
      sourceIvr: 'Publiée via appel IVR',
      sourceApp: 'Publiée via Smartphone',
      listenSummary:
        'Bienvenue dans votre espace agriculteur. Pour vendre votre récolte en 3 étapes : choisissez votre produit et votre prix, entrez la quantité en kilogrammes, puis indiquez la date et votre village.',
    },

    coop: {
      title: 'Espace Coopérative Agricole',
      badge: 'Coopérative',
      membersLabel: 'Nombre de membres impliqués',
      publishBulk: 'Publier une offre groupée',
      subtitle: 'Regroupez les récoltes de vos adhérents pour répondre aux gros volumes B2B.',
      activeCoopOffers: 'Offres coopératives actives',
      listenSummary:
        'Bienvenue sur l’espace coopérative. Publiez une offre groupée de grand volume en précisant le nombre de membres participants.',
    },

    ivr: {
      title: 'Simulateur IVR — Agriculteur sans smartphone',
      subtitle: 'Téléphone à touches avec synthèse vocale et sous-titres synchronisés',
      voiceOn: 'Voix activée',
      voiceOff: 'Mode muet',
      restartCall: 'Rappeler (*0)',
      smsTitle: 'SMS de confirmation reçu',
      subtitlesLabel: 'Sous-titres vocaux :',
      quickGuide: 'Utilisez le clavier du téléphone ou votre clavier. Touche # pour valider, * pour revenir.',
    },

    transporter: {
      title: 'Espace Transporteur Partenaire',
      selectProfile: 'Transporteur :',
      availableMissions: 'Missions disponibles',
      activeMissions: 'Mes missions en cours',
      earningsHistory: 'Historique des gains',
      acceptMission: 'Accepter la mission',
      scanPickup: 'Scanner QR Collecte (simulé)',
      scanDeliver: 'Scanner QR Livraison (simulé)',
      pickupPoints: 'Points de collecte :',
      deliverTo: 'Livraison à :',
      totalWeight: 'Poids total :',
      payout: 'Rémunération transport :',
      qrModalTitle: 'Scanner QR (Simulation)',
      qrScanning: 'Alignement du code-barres du lot agricole...',
      qrConfirmBtn: 'Valider le scan QR',
      totalReleased: 'Gains libérés',
      totalPending: 'Gains en cours',
    },

    admin: {
      title: 'Administration & Paramètres',
      ordersTable: 'Tableau des commandes',
      settingsTitle: 'Paramètres tarifaires modifiables',
      commissionLabel: 'Commission AgriLink (%)',
      minTransportLabel: 'Tarif minimum transport (DH)',
      ratePerKmLabel: 'Tarif transport par km (DH/km)',
      saveSettings: 'Appliquer les paramètres',
      disputesTitle: 'Résolution des litiges',
      noDisputes: 'Aucun litige en attente.',
      resolveProducers: 'Libérer aux agriculteurs & transporteur',
      resolveRefund: 'Rembourser l’acheteur',
      resolveSplit: 'Partage 50 / 50',
      resetData: 'Réinitialiser la démo',
    },

    notifications: {
      title: 'Journal des notifications (SMS & WhatsApp simulés)',
      empty: 'Aucune notification pour le moment.',
      close: 'Fermer',
    },

    marketplaceOffersTitle: 'Catalogue du marché — Offres disponibles en temps réel',
  },
} as const;

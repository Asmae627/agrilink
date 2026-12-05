/**
 * Core domain types for AgriLink B2B Marketplace.
 * Designed for direct migration from localStorage to a relational/document backend.
 */

export type Language = 'ar' | 'fr';

export type UserRole =
  | 'home'
  | 'buyer'
  | 'farmer_app'
  | 'farmer_ivr'
  | 'cooperative'
  | 'transporter'
  | 'admin';

export type ProductId =
  | 'tomatoes'
  | 'potatoes'
  | 'onions'
  | 'carrots'
  | 'peppers'
  | 'clementines';

export type QualityGrade = 'A' | 'B' | 'C';

export type OfferSource = 'app' | 'ivr' | 'cooperative';

export type OrderStatus =
  | 'created'
  | 'paid_escrow'
  | 'collected'
  | 'delivered'
  | 'confirmed'
  | 'funds_released'
  | 'disputed';

export type VillageId =
  | 'sefrou'
  | 'el_hajeb'
  | 'immouzer'
  | 'ain_taoujdate'
  | 'moulay_idriss'
  | 'boufekrane'
  | 'meknes_periph'
  | 'fes_saiss'
  | 'ribate_el_kheir'
  | 'azrou';

export type DestinationCityId = 'fes' | 'meknes' | 'sefrou' | 'ifrane';

export interface FarmerOffer {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  village: VillageId;
  product: ProductId;
  quality: QualityGrade;
  pricePerKg: number; // MAD (DH)
  totalKg: number;
  remainingKg: number;
  availableDate: string; // YYYY-MM-DD
  source: OfferSource;
  isCooperative: boolean;
  cooperativeName?: string;
  cooperativeMembers?: number;
  createdAt: string;
}

export interface BuyerProfile {
  id: string;
  nameFr: string;
  nameAr: string;
  type: 'restaurant' | 'wholesaler' | 'hotel';
  city: DestinationCityId;
  phone: string;
}

export interface TransporterProfile {
  id: string;
  name: string;
  vehicleFr: string;
  vehicleAr: string;
  capacityKg: number;
  baseCity: DestinationCityId;
  phone: string;
}

export interface BuyerDemand {
  buyerId: string;
  product: ProductId;
  quantityKg: number;
  deliveryDate: string; // YYYY-MM-DD
  destinationCity: DestinationCityId;
  minQuality: QualityGrade;
}

export interface PoolAllocation {
  offerId: string;
  sellerId: string;
  sellerName: string; // Kept internal for payout & transport pickup; never displayed to buyer in SmartPool proposal
  village: VillageId;
  allocatedKg: number;
  pricePerKg: number;
  subtotalMad: number;
  quality: QualityGrade;
  distanceKm: number;
  score: number;
  isCooperative: boolean;
}

export interface SmartPoolProposal {
  demand: BuyerDemand;
  allocations: PoolAllocation[];
  requestedKg: number;
  fulfilledKg: number;
  isPartial: boolean;
  farmersCount: number; // Number of distinct producers involved
  cooperativesCount: number;
  merchandiseCost: number;
  routeDistanceKm: number;
  transportCost: number;
  commissionRate: number;
  commissionAmount: number;
  totalPrice: number;
  averagePricePerKg: number;
}

export interface Order {
  id: string;
  reference: string;
  buyerId: string;
  buyerNameFr: string;
  buyerNameAr: string;
  product: ProductId;
  requestedKg: number;
  fulfilledKg: number;
  deliveryDate: string;
  destinationCity: DestinationCityId;
  minQuality: QualityGrade;
  status: OrderStatus;
  allocations: PoolAllocation[];
  farmersCount: number;
  merchandiseCost: number;
  routeDistanceKm: number;
  transportCost: number;
  commissionRate: number;
  commissionAmount: number;
  totalPrice: number;
  transporterId?: string;
  transporterName?: string;
  disputeReason?: string;
  disputeResolution?: 'release_producers' | 'refund_buyer' | 'split_50_50';
  createdAt: string;
  updatedAt: string;
}

export interface NotificationLog {
  id: string;
  channel: 'SMS' | 'WhatsApp';
  recipientRole: string;
  recipientLabel: string;
  messageAr: string;
  messageFr: string;
  orderRef?: string;
  timestamp: string;
}

export interface PlatformSettings {
  commissionRate: number; // Default 5 (%)
  minTransportFee: number; // Default 150 (MAD)
  transportRatePerKm: number; // Default 4.5 (MAD/km)
}

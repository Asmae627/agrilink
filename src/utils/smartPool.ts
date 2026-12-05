import {
  BuyerDemand,
  DestinationCityId,
  FarmerOffer,
  PlatformSettings,
  PoolAllocation,
  QualityGrade,
  SmartPoolProposal,
  VillageId,
} from '../types';

/**
 * Approximate road distance matrix (in km) within the Fès-Meknès region.
 */
export const DISTANCE_KM: Record<VillageId, Record<DestinationCityId, number>> = {
  sefrou: { fes: 28, meknes: 74, sefrou: 5, ifrane: 42 },
  el_hajeb: { fes: 68, meknes: 30, sefrou: 58, ifrane: 34 },
  immouzer: { fes: 36, meknes: 58, sefrou: 24, ifrane: 26 },
  ain_taoujdate: { fes: 34, meknes: 28, sefrou: 46, ifrane: 56 },
  moulay_idriss: { fes: 58, meknes: 26, sefrou: 76, ifrane: 78 },
  boufekrane: { fes: 62, meknes: 18, sefrou: 54, ifrane: 46 },
  meknes_periph: { fes: 56, meknes: 8, sefrou: 68, ifrane: 62 },
  fes_saiss: { fes: 12, meknes: 54, sefrou: 26, ifrane: 58 },
  ribate_el_kheir: { fes: 52, meknes: 88, sefrou: 24, ifrane: 64 },
  azrou: { fes: 78, meknes: 64, sefrou: 56, ifrane: 18 },
};

const QUALITY_RANK: Record<QualityGrade, number> = {
  A: 3,
  B: 2,
  C: 1,
};

const QUALITY_SCORE: Record<QualityGrade, number> = {
  A: 100,
  B: 70,
  C: 40,
};

/**
 * Checks whether an offer's quality meets or exceeds the buyer's minimum grade.
 */
export function isQualityCompatible(offerQuality: QualityGrade, minQuality: QualityGrade): boolean {
  return QUALITY_RANK[offerQuality] >= QUALITY_RANK[minQuality];
}

/**
 * SmartPool Matching Engine:
 * 1. Filter compatible offers (product, availableDate <= deliveryDate, quality >= minQuality, remainingKg > 0).
 * 2. Score each compatible offer:
 *    score = 60% price + 25% quality + 15% proximity
 * 3. Sort descending by score and accumulate quantities until requestedKg is met
 *    (or maximum available quantity is reached).
 * 4. Calculate total price:
 *    merchandise + transport (max(minFee, distanceKm * ratePerKm)) + AgriLink commission (%).
 */
export function buildSmartPoolProposal(
  demand: BuyerDemand,
  offers: FarmerOffer[],
  settings: PlatformSettings
): SmartPoolProposal {
  const compatible = offers.filter(
    (offer) =>
      offer.remainingKg > 0 &&
      offer.product === demand.product &&
      offer.availableDate <= demand.deliveryDate &&
      isQualityCompatible(offer.quality, demand.minQuality)
  );

  if (compatible.length === 0) {
    return {
      demand,
      allocations: [],
      requestedKg: demand.quantityKg,
      fulfilledKg: 0,
      isPartial: true,
      farmersCount: 0,
      cooperativesCount: 0,
      merchandiseCost: 0,
      routeDistanceKm: 0,
      transportCost: 0,
      commissionRate: settings.commissionRate,
      commissionAmount: 0,
      totalPrice: 0,
      averagePricePerKg: 0,
    };
  }

  const prices = compatible.map((o) => o.pricePerKg);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const distances = compatible.map((o) => DISTANCE_KM[o.village][demand.destinationCity]);
  const minDist = Math.min(...distances);
  const maxDist = Math.max(...distances);

  const scored = compatible
    .map((offer) => {
      const distanceKm = DISTANCE_KM[offer.village][demand.destinationCity];

      // 60% Price score (lower price = higher score)
      const priceScore =
        maxPrice === minPrice
          ? 100
          : 100 - ((offer.pricePerKg - minPrice) / (maxPrice - minPrice)) * 65;

      // 25% Quality score (A=100, B=70, C=40)
      const qualityScore = QUALITY_SCORE[offer.quality];

      // 15% Proximity score (shorter distance = higher score)
      const proximityScore =
        maxDist === minDist
          ? 100
          : 100 - ((distanceKm - minDist) / (maxDist - minDist)) * 70;

      const totalScore =
        0.6 * priceScore + 0.25 * qualityScore + 0.15 * proximityScore;

      return {
        offer,
        distanceKm,
        score: Math.round(totalScore * 10) / 10,
      };
    })
    .sort((a, b) => b.score - a.score);

  let remainingNeeded = demand.quantityKg;
  const allocations: PoolAllocation[] = [];

  for (const item of scored) {
    if (remainingNeeded <= 0) break;
    const takeKg = Math.min(remainingNeeded, item.offer.remainingKg);
    const subtotalMad = Math.round(takeKg * item.offer.pricePerKg * 100) / 100;

    allocations.push({
      offerId: item.offer.id,
      sellerId: item.offer.sellerId,
      sellerName: item.offer.sellerName,
      village: item.offer.village,
      allocatedKg: takeKg,
      pricePerKg: item.offer.pricePerKg,
      subtotalMad,
      quality: item.offer.quality,
      distanceKm: item.distanceKm,
      score: item.score,
      isCooperative: item.offer.isCooperative,
    });

    remainingNeeded -= takeKg;
  }

  const fulfilledKg = allocations.reduce((sum, a) => sum + a.allocatedKg, 0);
  const isPartial = fulfilledKg < demand.quantityKg;

  const merchandiseCost =
    Math.round(allocations.reduce((sum, a) => sum + a.subtotalMad, 0) * 100) / 100;

  // Collection route distance: farthest pickup + 15% inter-village consolidation factor for multiple stops
  const maxVillageDist = Math.max(...allocations.map((a) => a.distanceKm));
  const extraStops = Math.max(0, new Set(allocations.map((a) => a.village)).size - 1);
  const routeDistanceKm = Math.round(maxVillageDist + extraStops * 8);

  const transportCost = Math.max(
    settings.minTransportFee,
    Math.round(routeDistanceKm * settings.transportRatePerKm * 100) / 100
  );

  const commissionAmount =
    Math.round(
      (merchandiseCost + transportCost) * (settings.commissionRate / 100) * 100
    ) / 100;

  const totalPrice =
    Math.round((merchandiseCost + transportCost + commissionAmount) * 100) / 100;

  const uniqueSellers = new Set(allocations.map((a) => a.sellerId));
  const coopsCount = new Set(
    allocations.filter((a) => a.isCooperative).map((a) => a.sellerId)
  ).size;

  return {
    demand,
    allocations,
    requestedKg: demand.quantityKg,
    fulfilledKg,
    isPartial,
    farmersCount: uniqueSellers.size,
    cooperativesCount: coopsCount,
    merchandiseCost,
    routeDistanceKm,
    transportCost,
    commissionRate: settings.commissionRate,
    commissionAmount,
    totalPrice,
    averagePricePerKg:
      fulfilledKg > 0 ? Math.round((totalPrice / fulfilledKg) * 100) / 100 : 0,
  };
}

import { KmDetails, MealDetails, Expense, TaxSimulationResult } from '../types';

// Valeur forfaitaire d'un repas pris à domicile pour l'année FISCALE 2026
export const MEAL_HOME_VALUE_2026 = 5.35;
export const MEAL_MAX_DEDUCTIBLE_LIMIT_2026 = 20.70;

/**
 * Calcul des indemnités kilométriques selon le barème officiel de la DGFiP pour l'année fiscale 2026
 */
export function calculateKmAllowance(details: KmDetails): number {
  const { vehicleType, fiscalPower, distanceKm, isElectric } = details;
  if (distanceKm <= 0) return 0;

  let baseAmount = 0;

  if (vehicleType === 'car') {
    // Barème Automobiles Année Fiscale 2026
    if (fiscalPower <= 3) {
      if (distanceKm <= 5000) baseAmount = distanceKm * 0.529;
      else if (distanceKm <= 20000) baseAmount = (distanceKm * 0.316) + 1065;
      else baseAmount = distanceKm * 0.370;
    } else if (fiscalPower === 4) {
      if (distanceKm <= 5000) baseAmount = distanceKm * 0.606;
      else if (distanceKm <= 20000) baseAmount = (distanceKm * 0.340) + 1330;
      else baseAmount = distanceKm * 0.407;
    } else if (fiscalPower === 5) {
      if (distanceKm <= 5000) baseAmount = distanceKm * 0.636;
      else if (distanceKm <= 20000) baseAmount = (distanceKm * 0.357) + 1395;
      else baseAmount = distanceKm * 0.427;
    } else if (fiscalPower === 6) {
      if (distanceKm <= 5000) baseAmount = distanceKm * 0.665;
      else if (distanceKm <= 20000) baseAmount = (distanceKm * 0.374) + 1457;
      else baseAmount = distanceKm * 0.447;
    } else { // 7 CV et plus
      if (distanceKm <= 5000) baseAmount = distanceKm * 0.697;
      else if (distanceKm <= 20000) baseAmount = (distanceKm * 0.394) + 1515;
      else baseAmount = distanceKm * 0.470;
    }
  } else if (vehicleType === 'motorcycle') {
    // Barème Motocyclettes (> 50 cm3)
    if (fiscalPower <= 2) {
      if (distanceKm <= 3000) baseAmount = distanceKm * 0.395;
      else if (distanceKm <= 6000) baseAmount = (distanceKm * 0.099) + 891;
      else baseAmount = distanceKm * 0.247;
    } else if (fiscalPower <= 5) {
      if (distanceKm <= 3000) baseAmount = distanceKm * 0.468;
      else if (distanceKm <= 6000) baseAmount = (distanceKm * 0.082) + 1158;
      else baseAmount = distanceKm * 0.275;
    } else { // Plus de 5 CV
      if (distanceKm <= 3000) baseAmount = distanceKm * 0.606;
      else if (distanceKm <= 6000) baseAmount = (distanceKm * 0.079) + 1583;
      else baseAmount = distanceKm * 0.343;
    }
  } else if (vehicleType === 'moped') {
    // Barème Cyclomoteurs (<= 50 cm3)
    if (distanceKm <= 3000) baseAmount = distanceKm * 0.315;
    else if (distanceKm <= 6000) baseAmount = (distanceKm * 0.079) + 711;
    else baseAmount = distanceKm * 0.198;
  }

  // Majoration de 20% pour les véhicules 100% électriques
  if (isElectric) {
    baseAmount *= 1.20;
  }

  return Math.round(baseAmount * 100) / 100;
}

/**
 * Calcul de la déduction repas admise par le fisc pour l'année fiscale 2026
 */
export function calculateMealDeduction(totalCost: number): MealDetails {
  if (totalCost <= MEAL_HOME_VALUE_2026) {
    return {
      totalCost,
      allowanceDeduction: MEAL_HOME_VALUE_2026,
      deductibleAmount: 0
    };
  }

  // La valeur max admise est 20,70€, au-delà c'est réintégré
  const cappedCost = Math.min(totalCost, MEAL_MAX_DEDUCTIBLE_LIMIT_2026);
  const deductibleAmount = Math.max(0, cappedCost - MEAL_HOME_VALUE_2026);

  return {
    totalCost,
    allowanceDeduction: MEAL_HOME_VALUE_2026,
    deductibleAmount: Math.round(deductibleAmount * 100) / 100
  };
}

/**
 * Simulation comparative entre la déduction forfaitaire de 10% et les Frais Réels (Année Fiscale 2026)
 */
export function simulateTaxBenefit(
  expenses: Expense[], 
  annualGrossIncome: number = 32000
): TaxSimulationResult {
  const totalFraisReels = expenses.reduce((sum, item) => sum + (item.amount || 0), 0);

  // Abattement de 10% automatique (minimum 504 €, maximum 14 171 € pour l'année fiscale 2026)
  let standardDeduction10 = annualGrossIncome * 0.10;
  if (standardDeduction10 < 504) standardDeduction10 = 504;
  if (standardDeduction10 > 14171) standardDeduction10 = 14171;

  const fraisReelsGain = Math.max(0, totalFraisReels - standardDeduction10);
  const isFraisReelsAdvantageous = totalFraisReels > standardDeduction10;

  return {
    totalFraisReels: Math.round(totalFraisReels * 100) / 100,
    estimatedNetIncome: Math.max(0, annualGrossIncome - Math.max(standardDeduction10, totalFraisReels)),
    standardDeduction10: Math.round(standardDeduction10 * 100) / 100,
    fraisReelsGain: Math.round(fraisReelsGain * 100) / 100,
    isFraisReelsAdvantageous
  };
}

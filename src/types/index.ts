export type ExpenseCategory = 
  | 'km'              // Frais d'utilisation de véhicule personnel (Barème kilométrique)
  | 'meals'           // Repas pris sur le lieu de travail / déplacements
  | 'telework'        // Forfait / frais réels télétravail (bureau, électricité, internet)
  | 'supplies'        // Matériel, fournitures, téléphonie, informatique
  | 'training'        // Formations, documentation, cotisations syndicales / ordrales
  | 'travel'          // Transport en commun, péages, hébergement, stationnement
  | 'other';          // Autres frais professionnels exceptionnels

export interface KmDetails {
  vehicleType: 'car' | 'motorcycle' | 'moped'; // Voiture, Moto (>50cm3), Cyclomoteur (<=50cm3)
  fiscalPower: number; // CV fiscaux (ex: 3, 4, 5, 6, 7+)
  distanceKm: number;  // Distance parcourue pour ce trajet
  tripPurpose: string; // Ex: Trajet domicile-travail, Client Dupont
  isElectric?: boolean; // Majoration de 20% pour véhicules 100% électriques
}

export interface MealDetails {
  totalCost: number;     // Prix total payé pour le repas
  allowanceDeduction: number; // Valeur du repas pris à domicile (5,35 € en 2024/2025)
  deductibleAmount: number;   // Montant réellement déductible (Prix payé - Forfait domicile)
}

export interface Expense {
  id: string;
  date: string;          // YYYY-MM-DD
  category: ExpenseCategory;
  title: string;
  description?: string;
  amount: number;        // Montant déductible retenu (€)
  kmDetails?: KmDetails;
  mealDetails?: MealDetails;
  receiptDataUrl?: string;  // Image Base64 / PDF archivé
  receiptFileName?: string; // Nom du fichier d'origine
  archived: boolean;
  createdAt: number;
}

export interface TaxCategoryInfo {
  id: ExpenseCategory;
  name: string;
  iconName: string;
  description: string;
  deductionRules: string[];
  tips: string;
  examples: string[];
}

export interface TaxSimulationResult {
  totalFraisReels: number;
  estimatedNetIncome: number;
  standardDeduction10: number; // Abattement forfaitaire de 10% (min 504€, max 14171€)
  fraisReelsGain: number;       // Gain net d'assiette imposable si frais réels
  isFraisReelsAdvantageous: boolean;
}

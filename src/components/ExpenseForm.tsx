import React, { useState, useEffect } from 'react';
import { Expense, ExpenseCategory, KmDetails } from '../types';
import { TAX_CATEGORIES_INFO } from '../constants/taxCategories';
import { calculateKmAllowance, calculateMealDeduction, MEAL_HOME_VALUE_2026 } from '../utils/taxCalculations';
import { Camera, Upload, Trash2, Save, AlertCircle, FileCheck, Info } from 'lucide-react';

interface ExpenseFormProps {
  initialExpense?: Expense | null;
  initialCategory?: ExpenseCategory;
  onSave: (expense: Expense) => Promise<void>;
  onCancel: () => void;
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({
  initialExpense,
  initialCategory,
  onSave,
  onCancel
}) => {
  const [category, setCategory] = useState<ExpenseCategory>(
    initialExpense?.category || initialCategory || 'km'
  );
  const [date, setDate] = useState<string>(
    initialExpense?.date || new Date().toISOString().split('T')[0]
  );
  const [title, setTitle] = useState<string>(initialExpense?.title || '');
  const [description, setDescription] = useState<string>(initialExpense?.description || '');
  const [amount, setAmount] = useState<string>(
    initialExpense?.amount ? initialExpense.amount.toString() : ''
  );

  // Détails Kilométriques
  const [vehicleType, setVehicleType] = useState<'car' | 'motorcycle' | 'moped'>(
    initialExpense?.kmDetails?.vehicleType || 'car'
  );
  const [fiscalPower, setFiscalPower] = useState<number>(
    initialExpense?.kmDetails?.fiscalPower || 4
  );
  const [distanceKm, setDistanceKm] = useState<string>(
    initialExpense?.kmDetails?.distanceKm ? initialExpense.kmDetails.distanceKm.toString() : ''
  );
  const [tripPurpose, setTripPurpose] = useState<string>(
    initialExpense?.kmDetails?.tripPurpose || ''
  );
  const [isElectric, setIsElectric] = useState<boolean>(
    initialExpense?.kmDetails?.isElectric || false
  );

  // Détails Repas
  const [mealTotalCost, setMealTotalCost] = useState<string>(
    initialExpense?.mealDetails?.totalCost ? initialExpense.mealDetails.totalCost.toString() : ''
  );

  // Justificatif / Facture archivée
  const [receiptDataUrl, setReceiptDataUrl] = useState<string | undefined>(
    initialExpense?.receiptDataUrl
  );
  const [receiptFileName, setReceiptFileName] = useState<string | undefined>(
    initialExpense?.receiptFileName
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Mise à jour automatique des calculs pour Km et Repas
  useEffect(() => {
    if (category === 'km') {
      const dist = parseFloat(distanceKm) || 0;
      if (dist > 0) {
        const kmDetailsObj: KmDetails = {
          vehicleType,
          fiscalPower,
          distanceKm: dist,
          tripPurpose,
          isElectric
        };
        const calculatedAllowance = calculateKmAllowance(kmDetailsObj);
        setAmount(calculatedAllowance.toString());
        if (!title || title.startsWith('Trajet ')) {
          setTitle(`Trajet ${dist} km - ${tripPurpose || 'Déplacement'}`);
        }
      }
    } else if (category === 'meals') {
      const cost = parseFloat(mealTotalCost) || 0;
      if (cost > 0) {
        const mealObj = calculateMealDeduction(cost);
        setAmount(mealObj.deductibleAmount.toString());
        if (!title || title.startsWith('Repas ')) {
          setTitle(`Repas (${cost}€) - Déduction ${mealObj.deductibleAmount}€`);
        }
      }
    }
  }, [category, vehicleType, fiscalPower, distanceKm, tripPurpose, isElectric, mealTotalCost]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) { // Limite 8 Mo
      setErrorMsg("Le fichier est trop volumineux (max 8 Mo).");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setReceiptDataUrl(reader.result as string);
      setReceiptFileName(file.name);
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg("Veuillez saisir un montant valide supérieur à 0.");
      return;
    }

    if (!title.trim()) {
      setErrorMsg("Veuillez donner un libellé à votre dépense.");
      return;
    }

    setIsSubmitting(true);

    try {
      const expenseToSave: Expense = {
        id: initialExpense?.id || `exp_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        date,
        category,
        title: title.trim(),
        description: description.trim(),
        amount: parsedAmount,
        receiptDataUrl,
        receiptFileName,
        archived: true,
        createdAt: initialExpense?.createdAt || Date.now(),
        ...(category === 'km' && {
          kmDetails: {
            vehicleType,
            fiscalPower,
            distanceKm: parseFloat(distanceKm) || 0,
            tripPurpose,
            isElectric
          }
        }),
        ...(category === 'meals' && {
          mealDetails: calculateMealDeduction(parseFloat(mealTotalCost) || 0)
        })
      };

      await onSave(expenseToSave);
    } catch (err) {
      setErrorMsg("Erreur lors de la sauvegarde dans IndexedDB.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCategoryInfo = TAX_CATEGORIES_INFO.find(c => c.id === category);

  return (
    <div className="pb-24 pt-2 px-4 max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-france-blue text-white px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-base">
            {initialExpense ? 'Modifier la dépense' : 'Nouvelle Dépense Professionnelle'}
          </h2>
          <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full font-medium">
            Archivage Fiscale
          </span>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="bg-red-50 border-l-4 border-france-red p-3 rounded-r-lg flex items-start gap-2 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 text-france-red shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Catégorie */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Catégorie de Frais Réels *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-france-blue focus:bg-white focus:outline-none"
            >
              {TAX_CATEGORIES_INFO.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {selectedCategoryInfo && (
              <p className="text-[11px] text-gray-500 mt-1 flex items-center gap-1">
                <Info className="w-3 h-3 text-france-blue shrink-0" /> {selectedCategoryInfo.description}
              </p>
            )}
          </div>

          {/* Date & Montant */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Date de la dépense *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-france-blue focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Montant Déductible (€) *
              </label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                readOnly={category === 'km' || category === 'meals'}
                required
                className={`w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-bold text-france-blue focus:ring-2 focus:ring-france-blue focus:outline-none ${
                  category === 'km' || category === 'meals' ? 'bg-blue-50/70' : 'bg-gray-50'
                }`}
              />
            </div>
          </div>

          {/* Calculateur Spécifique Barème Kilométrique */}
          {category === 'km' && (
            <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3.5 space-y-3">
              <h3 className="text-xs font-bold text-france-blue uppercase tracking-wider">
                Calculateur Barème Kilométrique Officiel 2026
              </h3>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Type de véhicule</label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value as any)}
                    className="w-full bg-white border border-gray-300 rounded-lg text-xs p-2"
                  >
                    <option value="car">Automobile</option>
                    <option value="motorcycle">Moto (&gt;50cm³)</option>
                    <option value="moped">Cyclomoteur (&le;50cm³)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Puissance Fiscale</label>
                  <select
                    value={fiscalPower}
                    onChange={(e) => setFiscalPower(parseInt(e.target.value))}
                    className="w-full bg-white border border-gray-300 rounded-lg text-xs p-2"
                  >
                    <option value={3}>3 CV ou moins</option>
                    <option value={4}>4 CV</option>
                    <option value={5}>5 CV</option>
                    <option value={6}>6 CV</option>
                    <option value={7}>7 CV et plus</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">Distance Parcourue (Km)</label>
                <input
                  type="number"
                  placeholder="Ex: 35"
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg text-xs p-2 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">Motif du trajet</label>
                <input
                  type="text"
                  placeholder="Ex: Trajet Domicile-Travail, Client Lyon..."
                  value={tripPurpose}
                  onChange={(e) => setTripPurpose(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg text-xs p-2"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="electricCheck"
                  checked={isElectric}
                  onChange={(e) => setIsElectric(e.target.checked)}
                  className="w-4 h-4 text-france-blue rounded border-gray-300 focus:ring-france-blue"
                />
                <label htmlFor="electricCheck" className="text-xs text-gray-800 font-medium cursor-pointer">
                  Véhicule 100% Électrique (+20% de majoration)
                </label>
              </div>
            </div>
          )}

          {/* Calculateur Spécifique Repas */}
          {category === 'meals' && (
            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3.5 space-y-3">
              <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                Calculateur Repas Hors Domicile
              </h3>
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">Prix payé pour le repas (€)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Ex: 12.50"
                  value={mealTotalCost}
                  onChange={(e) => setMealTotalCost(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg text-xs p-2 font-semibold"
                />
              </div>
              <p className="text-[11px] text-amber-800">
                • Forfait non déductible (repas domicile) : <strong>{MEAL_HOME_VALUE_2026} €</strong><br />
                • Montant déductible retenu : <strong>{amount || 0} €</strong>
              </p>
            </div>
          )}

          {/* Libellé & Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Libellé / Intitulé *</label>
            <input
              type="text"
              placeholder="Ex: Facture Ordinateur Dell, Billet TGV Paris..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-france-blue focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Notes ou Justification complémentaire</label>
            <textarea
              placeholder="Renseignez le contexte professionnel ou des détails utiles pour les impôts..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-france-blue focus:bg-white focus:outline-none"
            />
          </div>

          {/* Section Archivage de Facture / Justificatif */}
          <div className="border-t border-gray-200 pt-3">
            <label className="block text-xs font-semibold text-gray-800 mb-2 flex items-center justify-between">
              <span>Archiver la Facture / Justificatif</span>
              <span className="text-[10px] text-emerald-600 font-medium">Requis pour déduction</span>
            </label>

            {receiptDataUrl ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2 overflow-hidden pr-2">
                  <FileCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span className="text-xs text-emerald-900 truncate font-medium">
                    {receiptFileName || 'Justificatif_Archivé.png'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReceiptDataUrl(undefined);
                    setReceiptFileName(undefined);
                  }}
                  className="p-1 text-red-500 hover:bg-red-100 rounded-lg transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <label className="cursor-pointer bg-gray-50 hover:bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl p-3 text-center flex flex-col items-center justify-center transition-colors">
                  <Camera className="w-5 h-5 text-france-blue mb-1" />
                  <span className="text-[11px] text-gray-700 font-medium">Prendre Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <label className="cursor-pointer bg-gray-50 hover:bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl p-3 text-center flex flex-col items-center justify-center transition-colors">
                  <Upload className="w-5 h-5 text-france-blue mb-1" />
                  <span className="text-[11px] text-gray-700 font-medium">Importer Fichier</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Boutons d'action */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 bg-france-blue hover:bg-blue-900 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md transition-colors"
            >
              <Save className="w-4 h-4" />
              {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

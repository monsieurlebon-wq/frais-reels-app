import React, { useState } from 'react';
import { Expense } from '../types';
import { TAX_CATEGORIES_INFO } from '../constants/taxCategories';
import { 
  Car, Utensils, Laptop, Smartphone, GraduationCap, Plane, MoreHorizontal, 
  Search, Trash2, Edit3, Eye, FileText, Plus, Calendar 
} from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  onAddNew: () => void;
}

const iconMap: Record<string, React.ElementType> = {
  Car,
  Utensils,
  Laptop,
  Smartphone,
  GraduationCap,
  Plane,
  MoreHorizontal
};

export const ExpenseList: React.FC<ExpenseListProps> = ({
  expenses,
  onEdit,
  onDelete,
  onAddNew
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState<string | null>(null);

  const filteredExpenses = expenses.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalFilteredAmount = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="pb-24 pt-2 px-4 max-w-md mx-auto space-y-3">
      {/* Search and Category Filter Bar */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Rechercher une facture, un motif..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-france-blue focus:outline-none shadow-sm"
          />
        </div>

        {/* Horizontal Category Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-full whitespace-nowrap font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-france-blue text-white shadow-xs'
                : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            Toutes ({expenses.length})
          </button>
          {TAX_CATEGORIES_INFO.map((cat) => {
            const count = expenses.filter(e => e.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full whitespace-nowrap font-medium transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-france-blue text-white shadow-xs'
                    : 'bg-white text-gray-600 border border-gray-200'
                }`}
              >
                {cat.name.split(' ')[0]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* List Header / Summary info */}
      <div className="flex items-center justify-between text-xs text-gray-600 px-1 pt-1">
        <span>{filteredExpenses.length} justificatif(s) trouvé(s)</span>
        <span className="font-bold text-france-blue text-sm">
          {totalFilteredAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
        </span>
      </div>

      {/* Expense Cards List */}
      {filteredExpenses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-8 text-center space-y-3 my-4">
          <div className="w-12 h-12 bg-blue-50 text-france-blue rounded-full flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-sm">Aucun justificatif pour le moment</h3>
            <p className="text-xs text-gray-500 mt-1">
              Commencez à ajouter vos frais professionnels pour préparer votre déclaration d'impôts.
            </p>
          </div>
          <button
            onClick={onAddNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-france-blue text-white rounded-xl text-xs font-semibold shadow-sm hover:bg-blue-900 transition-colors"
          >
            <Plus className="w-4 h-4" /> Ajouter ma première dépense
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredExpenses.map((expense) => {
            const catInfo = TAX_CATEGORIES_INFO.find(c => c.id === expense.category);
            const IconComponent = iconMap[catInfo?.iconName || 'MoreHorizontal'] || MoreHorizontal;

            return (
              <div
                key={expense.id}
                className="bg-white rounded-xl border border-gray-200 p-3.5 shadow-2xs hover:shadow-xs transition-shadow"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-50 text-france-blue shrink-0 mt-0.5">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm leading-snug">{expense.title}</h4>
                      <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {new Date(expense.date).toLocaleDateString('fr-FR')}
                        </span>
                        <span>•</span>
                        <span className="text-gray-600 font-medium">{catInfo?.name || expense.category}</span>
                      </div>
                      {expense.description && (
                        <p className="text-xs text-gray-600 mt-1 line-clamp-1 italic">{expense.description}</p>
                      )}
                      {expense.kmDetails && (
                        <p className="text-[11px] text-blue-700 bg-blue-50/70 inline-block px-2 py-0.5 rounded-md mt-1 font-medium">
                          {expense.kmDetails.distanceKm} km • {expense.kmDetails.fiscalPower} CV • {expense.kmDetails.vehicleType === 'car' ? 'Voiture' : 'Deux-roues'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-bold text-sm text-france-blue">
                      {expense.amount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
                    </div>
                    {expense.receiptDataUrl ? (
                      <span className="inline-block text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-medium mt-1">
                        ✓ Justificatif archivé
                      </span>
                    ) : (
                      <span className="inline-block text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded font-medium mt-1">
                        ! Sans reçu
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex items-center justify-between border-t border-gray-100 mt-3 pt-2 text-xs text-gray-500">
                  <div className="flex items-center gap-2">
                    {expense.receiptDataUrl && (
                      <button
                        onClick={() => setPreviewReceiptUrl(expense.receiptDataUrl || null)}
                        className="flex items-center gap-1 text-france-blue font-medium hover:underline text-[11px]"
                      >
                        <Eye className="w-3.5 h-3.5" /> Voir la facture
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEdit(expense)}
                      className="p-1.5 text-gray-500 hover:text-france-blue hover:bg-gray-100 rounded-lg transition-colors"
                      title="Modifier"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(expense.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal aperçu de facture */}
      {previewReceiptUrl && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full overflow-hidden shadow-2xl space-y-3 p-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-sm text-gray-900">Aperçu du Justificatif Archivé</h3>
              <button
                onClick={() => setPreviewReceiptUrl(null)}
                className="text-gray-500 hover:text-gray-800 font-bold text-lg"
              >
                ✕
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto flex items-center justify-center bg-gray-100 rounded-xl p-2 border">
              {previewReceiptUrl.startsWith('data:image/') ? (
                <img src={previewReceiptUrl} alt="Facture archivée" className="max-w-full h-auto object-contain rounded-lg" />
              ) : (
                <div className="text-center py-6">
                  <FileText className="w-12 h-12 text-france-blue mx-auto mb-2" />
                  <p className="text-xs font-semibold text-gray-700">Document PDF Archivé</p>
                  <a
                    href={previewReceiptUrl}
                    download="Justificatif_Frais_Reels.pdf"
                    className="mt-3 inline-block bg-france-blue text-white text-xs px-4 py-2 rounded-lg font-medium"
                  >
                    Télécharger / Ouvrir le PDF
                  </a>
                </div>
              )}
            </div>
            <button
              onClick={() => setPreviewReceiptUrl(null)}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

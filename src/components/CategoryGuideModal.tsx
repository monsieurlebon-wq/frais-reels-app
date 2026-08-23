import React, { useState } from 'react';
import { TAX_CATEGORIES_INFO } from '../constants/taxCategories';
import { Car, Utensils, Laptop, Smartphone, GraduationCap, Plane, MoreHorizontal, CheckCircle2, AlertCircle, Info, Search } from 'lucide-react';
import { ExpenseCategory } from '../types';

interface CategoryGuideModalProps {
  onSelectCategory?: (category: ExpenseCategory) => void;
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

export const CategoryGuideModal: React.FC<CategoryGuideModalProps> = ({ onSelectCategory }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<string | null>(TAX_CATEGORIES_INFO[0].id);

  const filteredCategories = TAX_CATEGORIES_INFO.filter(cat => 
    cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cat.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cat.examples.some(ex => ex.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="pb-24 pt-2 px-4 max-w-md mx-auto">
      <div className="bg-gradient-to-br from-france-blue to-blue-900 text-white p-4 rounded-2xl shadow-md mb-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Info className="w-5 h-5 text-blue-300" /> Guide des Frais Réels Déductibles
        </h2>
        <p className="text-xs text-blue-100 mt-1 leading-relaxed">
          Pour déclarer vos frais réels aux impôts français, vos dépenses doivent être payées au cours de l'année d'imposition, directement liées à votre activité professionnelle, et justifiées par une facture conservée.
        </p>
      </div>

      {/* Barre de recherche */}
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Rechercher une dépense (ex: TGV, écran, repas...)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-france-blue focus:outline-none shadow-sm"
        />
      </div>

      <div className="space-y-3">
        {filteredCategories.map((cat) => {
          const IconComponent = iconMap[cat.iconName] || MoreHorizontal;
          const isExpanded = expandedCategory === cat.id;

          return (
            <div 
              key={cat.id} 
              className={`bg-white rounded-xl border transition-all duration-200 overflow-hidden shadow-sm ${
                isExpanded ? 'border-france-blue ring-1 ring-france-blue' : 'border-gray-200'
              }`}
            >
              <button
                onClick={() => setExpandedCategory(isExpanded ? null : cat.id)}
                className="w-full p-4 text-left flex items-start gap-3 hover:bg-gray-50"
              >
                <div className={`p-2.5 rounded-xl ${isExpanded ? 'bg-france-blue text-white' : 'bg-blue-50 text-france-blue'}`}>
                  <IconComponent className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 text-sm">{cat.name}</h3>
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{cat.description}</p>
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 pt-1 border-t border-gray-100 bg-slate-50/50 space-y-3">
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> Règles de déduction
                    </h4>
                    <ul className="space-y-1 pl-1">
                      {cat.deductionRules.map((rule, idx) => (
                        <li key={idx} className="text-xs text-gray-700 leading-normal flex items-start gap-1.5">
                          <span className="text-france-blue text-base leading-none">•</span>
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500" /> Exemples courants
                    </h4>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {cat.examples.map((ex, idx) => (
                        <span key={idx} className="inline-block bg-white text-gray-700 text-[11px] px-2.5 py-1 rounded-md border border-gray-200 shadow-2xs">
                          {ex}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-xs text-amber-900 mt-2">
                    <strong className="font-semibold">Conseil Justificatif :</strong> {cat.tips}
                  </div>

                  {onSelectCategory && (
                    <button
                      onClick={() => onSelectCategory(cat.id)}
                      className="w-full mt-3 py-2 bg-france-blue text-white rounded-lg text-xs font-semibold hover:bg-blue-900 transition-colors shadow-sm"
                    >
                      Ajouter une dépense dans cette catégorie
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

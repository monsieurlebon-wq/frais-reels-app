import React from 'react';
import { PlusCircle, Receipt, PieChart, BookOpen, Calculator } from 'lucide-react';

export type TabType = 'list' | 'add' | 'summary' | 'guide' | 'km_calc';

interface BottomNavProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'list', label: 'Dépenses', icon: Receipt },
    { id: 'add', label: 'Ajouter', icon: PlusCircle, highlight: true },
    { id: 'summary', label: 'Résumé', icon: PieChart },
    { id: 'guide', label: 'Guide', icon: BookOpen },
    { id: 'km_calc', label: 'Barème Km', icon: Calculator },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 pb-safe">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          if (item.highlight) {
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabType)}
                className="flex flex-col items-center justify-center -mt-5"
              >
                <div className={`p-3.5 rounded-full text-white shadow-lg transition-transform active:scale-95 ${
                  isActive ? 'bg-france-red ring-4 ring-red-100' : 'bg-france-blue'
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className={`text-[10px] font-medium mt-1 ${isActive ? 'text-france-red font-bold' : 'text-gray-600'}`}>
                  {item.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as TabType)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors ${
                isActive ? 'text-france-blue font-bold' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-france-blue' : 'text-gray-500'}`} />
              <span className="text-[10px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

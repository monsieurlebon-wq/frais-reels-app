import React from 'react';
import { FileText, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  totalAmount: number;
}

export const Header: React.FC<HeaderProps> = ({ totalAmount }) => {
  return (
    <header className="bg-france-blue text-white sticky top-0 z-30 shadow-md px-4 py-3 border-b border-blue-900">
      <div className="flex items-center justify-between max-w-md mx-auto">
        <div className="flex items-center space-x-2">
          <div className="bg-france-red p-2 rounded-xl text-white flex items-center justify-center shadow">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight tracking-wide">Frais Réels Pro</h1>
            <p className="text-xs text-blue-200 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-green-400" /> Année Fiscale 2026
            </p>
          </div>
        </div>
        <div className="bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg text-right border border-white/20">
          <span className="text-[10px] text-blue-200 uppercase tracking-wider block font-semibold">Total Réel</span>
          <span className="font-bold text-sm tracking-tight text-white">{totalAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</span>
        </div>
      </div>
    </header>
  );
};

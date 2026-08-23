import React, { useState } from 'react';
import { Expense } from '../types';
import { TAX_CATEGORIES_INFO } from '../constants/taxCategories';
import { simulateTaxBenefit } from '../utils/taxCalculations';
import { 
  PieChart, Download, FileSpreadsheet, 
  HelpCircle, Award, ShieldCheck 
} from 'lucide-react';
import jsPDF from 'jspdf';

interface SummaryDashboardProps {
  expenses: Expense[];
  onNavigateToGuide: () => void;
}

export const SummaryDashboard: React.FC<SummaryDashboardProps> = ({
  expenses,
  onNavigateToGuide
}) => {
  const [annualGrossIncome, setAnnualGrossIncome] = useState<number>(32000);

  const simulation = simulateTaxBenefit(expenses, annualGrossIncome);

  // Groupement par catégorie
  const categoryTotals = TAX_CATEGORIES_INFO.map(cat => {
    const categoryExpenses = expenses.filter(e => e.category === cat.id);
    const sum = categoryExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    return {
      category: cat,
      sum,
      count: categoryExpenses.length,
      percentage: simulation.totalFraisReels > 0 ? (sum / simulation.totalFraisReels) * 100 : 0
    };
  }).filter(c => c.count > 0);

  // Exportation CSV
  const exportCSV = () => {
    const headers = ['ID', 'Date', 'Categorie', 'Titre', 'Montant (€)', 'Justificatif Archive', 'Nom Fichier', 'Description'];
    const rows = expenses.map(e => [
      e.id,
      e.date,
      TAX_CATEGORIES_INFO.find(c => c.id === e.category)?.name || e.category,
      `"${e.title.replace(/"/g, '""')}"`,
      e.amount.toFixed(2),
      e.receiptDataUrl ? 'Oui' : 'Non',
      `"${(e.receiptFileName || '').replace(/"/g, '""')}"`,
      `"${(e.description || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Frais_Reels_Impots_Annee_Fiscale_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Exportation PDF du Rapport complet avec intégration des photos/justificatifs
  const exportPDF = () => {
    const doc = new jsPDF();
    const primaryColor = [0, 38, 84]; // France Blue

    // Header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 35, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('DÉCLARATION DES FRAIS RÉELS', 14, 18);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Rapport Justificatif Impôts - ANNÉE FISCALE 2026`, 14, 26);
    doc.text(`Généré le : ${new Date().toLocaleDateString('fr-FR')}`, 140, 26);

    // Résumé
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('SYNTHÈSE DE LA DÉCLARATION 2026 (CASE 1AK / 1BK)', 14, 46);

    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(245, 247, 250);
    doc.roundedRect(14, 50, 182, 32, 2, 2, 'FD');

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Montant Total à Déclarer aux Impôts 2026 :`, 20, 60);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(0, 38, 84);
    doc.text(`${simulation.totalFraisReels.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €`, 120, 60);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    doc.text(`Abattement Forfaitaire 10% évité : ${simulation.standardDeduction10.toLocaleString('fr-FR')} €`, 20, 70);
    doc.text(`Gain net sur l'assiette imposable : +${simulation.fraisReelsGain.toLocaleString('fr-FR')} €`, 20, 76);

    // Tableau des Dépenses
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('DÉTAIL DES FRAIS PROFESSIONNELS & JUSTIFICATIFS', 14, 94);

    let y = 102;
    doc.setFillColor(230, 235, 245);
    doc.rect(14, y, 182, 8, 'F');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Date', 18, y + 5.5);
    doc.text('Catégorie', 42, y + 5.5);
    doc.text('Intitulé Dépense', 90, y + 5.5);
    doc.text('Montant', 165, y + 5.5);

    y += 10;
    doc.setFont('helvetica', 'normal');

    expenses.forEach((exp, idx) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }

      if (idx % 2 === 1) {
        doc.setFillColor(248, 249, 250);
        doc.rect(14, y - 4, 182, 8, 'F');
      }

      const catName = TAX_CATEGORIES_INFO.find(c => c.id === exp.category)?.name || exp.category;
      doc.text(new Date(exp.date).toLocaleDateString('fr-FR'), 18, y);
      doc.text(catName.substring(0, 22), 42, y);
      doc.text(exp.title.substring(0, 38), 90, y);
      doc.text(`${exp.amount.toFixed(2)} €`, 165, y);

      y += 8;
    });

    // Signature / Footer page synthèse
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text('Document généré via Frais Réels Pro Android. Conservez les pièces justificatives pendant 3 ans.', 14, 288);

    // SECTION : INTÉGRATION DES PIÈCES JUSTIFICATIVES / PHOTOS
    const expensesWithReceipts = expenses.filter(e => e.receiptDataUrl);

    if (expensesWithReceipts.length > 0) {
      doc.addPage();

      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, 210, 20, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('ANNEXE : PIÈCES JUSTIFICATIVES ET FACTURES ARCHIVÉES', 14, 14);

      let currentY = 30;

      expensesWithReceipts.forEach((exp, index) => {
        // En-tête pour chaque facture
        if (currentY > 200) {
          doc.addPage();
          currentY = 20;
        }

        const catName = TAX_CATEGORIES_INFO.find(c => c.id === exp.category)?.name || exp.category;

        doc.setDrawColor(0, 38, 84);
        doc.setFillColor(240, 244, 249);
        doc.roundedRect(14, currentY, 182, 18, 2, 2, 'FD');

        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 38, 84);
        doc.text(`Justificatif #${index + 1} : ${exp.title}`, 18, currentY + 7);

        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(80, 80, 80);
        doc.text(`Date : ${new Date(exp.date).toLocaleDateString('fr-FR')} | Catégorie : ${catName} | Montant : ${exp.amount.toFixed(2)} €`, 18, currentY + 13);

        currentY += 22;

        // Si la pièce est une image (DataURL image/png, image/jpeg, etc.)
        if (exp.receiptDataUrl && exp.receiptDataUrl.startsWith('data:image/')) {
          try {
            // Insérer l'image dans le PDF
            const imgProps = doc.getImageProperties(exp.receiptDataUrl);
            const pdfWidth = 182;
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            // Limiter la hauteur de l'image pour qu'elle tienne sur la page
            const maxHeight = 120;
            const finalHeight = Math.min(pdfHeight, maxHeight);
            const finalWidth = (imgProps.width * finalHeight) / imgProps.height;

            if (currentY + finalHeight > 280) {
              doc.addPage();
              currentY = 20;
            }

            doc.addImage(
              exp.receiptDataUrl,
              'JPEG',
              (210 - finalWidth) / 2,
              currentY,
              finalWidth,
              finalHeight
            );

            currentY += finalHeight + 15;
          } catch (e) {
            console.error("Erreur lors de l'insertion de l'image dans le PDF:", e);
            doc.setTextColor(200, 0, 0);
            doc.text("[Image non lisible ou format non supporté dans le rapport PDF]", 18, currentY + 10);
            currentY += 20;
          }
        } else {
          // Document PDF ou autre format non-image
          doc.setFontSize(9);
          doc.setTextColor(100, 100, 100);
          doc.text(`[Document joint archivé au format PDF : ${exp.receiptFileName || 'Facture_Jointe.pdf'}]`, 18, currentY + 5);
          currentY += 15;
        }
      });
    }

    doc.save(`Frais_Reels_Impots_Annee_Fiscale_2026.pdf`);
  };

  return (
    <div className="pb-24 pt-2 px-4 max-w-md mx-auto space-y-4">
      {/* Dynamic Recommendation Card */}
      <div className={`p-4 rounded-2xl border shadow-sm ${
        simulation.isFraisReelsAdvantageous 
          ? 'bg-gradient-to-br from-emerald-900 to-green-800 text-white border-emerald-700'
          : 'bg-gradient-to-br from-amber-900 to-orange-800 text-white border-amber-700'
      }`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-6 h-6 text-yellow-300" />
            <h2 className="font-bold text-base">
              {simulation.isFraisReelsAdvantageous 
                ? 'Les Frais Réels sont avantageux !' 
                : 'Poursuivez la saisie de vos frais'}
            </h2>
          </div>
          <span className="text-[10px] uppercase font-bold bg-white/20 px-2 py-0.5 rounded">
            Fiscale 2026
          </span>
        </div>

        <p className="text-xs text-emerald-100 mt-2 leading-relaxed">
          {simulation.isFraisReelsAdvantageous ? (
            <>
              Vos frais réels accumulés (<strong>{simulation.totalFraisReels.toLocaleString('fr-FR')} €</strong>) dépassent l'abattement automatique de 10% (<strong>{simulation.standardDeduction10.toLocaleString('fr-FR')} €</strong>).
              Vous réduisez votre revenu imposable 2026 de <strong>+{simulation.fraisReelsGain.toLocaleString('fr-FR')} €</strong> !
            </>
          ) : (
            <>
              Vos frais réels actuels (<strong>{simulation.totalFraisReels.toLocaleString('fr-FR')} €</strong>) n'ont pas encore dépassé la déduction forfaitaire automatique de 10% (<strong>{simulation.standardDeduction10.toLocaleString('fr-FR')} €</strong>).
            </>
          )}
        </p>

        {/* Input Revenu Net Brut */}
        <div className="mt-3 pt-3 border-t border-white/20 flex items-center justify-between">
          <label className="text-xs text-white/90 font-medium">Revenu Net Imposable estimé :</label>
          <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded-lg">
            <input
              type="number"
              value={annualGrossIncome}
              onChange={(e) => setAnnualGrossIncome(Number(e.target.value))}
              className="w-20 bg-transparent text-right text-xs font-bold text-white focus:outline-none"
            />
            <span className="text-xs">€</span>
          </div>
        </div>
      </div>

      {/* Tax Cases Reference for Impots.gouv.fr */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-2xs space-y-3">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2">
          <h3 className="font-bold text-xs text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-france-blue" />
            Déclaration Impôts 2026 (Case 1AK / 1BK)
          </h3>
          <span className="text-[10px] bg-blue-50 text-france-blue font-bold px-2 py-0.5 rounded-full">
            Cerfa 2042
          </span>
        </div>

        <div className="bg-blue-50/60 p-3 rounded-xl border border-blue-100 flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-600 block">Montant exact à inscrire case <strong>1AK</strong> :</span>
            <span className="text-xl font-extrabold text-france-blue tracking-tight">
              {simulation.totalFraisReels.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} €
            </span>
          </div>
          <button
            onClick={exportPDF}
            className="px-3 py-2 bg-france-blue text-white rounded-xl text-xs font-bold shadow-xs hover:bg-blue-900 flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> PDF avec Justificatifs
          </button>
        </div>

        <p className="text-[11px] text-gray-500 leading-normal">
          💡 En inscrivant ce montant en case 1AK sur impots.gouv.fr lors de la déclaration 2026, l'export PDF inclut désormais toutes vos pièces justificatives imprimées en annexe.
        </p>
      </div>

      {/* Expense Distribution by Category */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-2xs space-y-3">
        <h3 className="font-bold text-xs text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
          <PieChart className="w-4 h-4 text-france-blue" />
          Répartition par Poste de Dépense
        </h3>

        {categoryTotals.length === 0 ? (
          <p className="text-xs text-gray-500 text-center py-4">Aucune dépense enregistrée.</p>
        ) : (
          <div className="space-y-2.5">
            {categoryTotals.map(({ category, sum, count, percentage }) => (
              <div key={category.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-800">{category.name} ({count})</span>
                  <span className="font-bold text-france-blue">{sum.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</span>
                </div>
                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-france-blue h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, percentage)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Export Action Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          onClick={exportCSV}
          className="py-3 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-1.5 shadow-2xs"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Export Excel/CSV
        </button>

        <button
          onClick={onNavigateToGuide}
          className="py-3 bg-white border border-gray-300 rounded-xl text-xs font-bold text-france-blue hover:bg-gray-50 flex items-center justify-center gap-1.5 shadow-2xs"
        >
          <HelpCircle className="w-4 h-4 text-france-blue" /> Guide Déductibilité
        </button>
      </div>
    </div>
  );
};

import { useEffect, useState } from 'react';
import { Expense, ExpenseCategory } from './types';
import { getAllExpenses, saveExpense, deleteExpense } from './services/db';
import { Header } from './components/Header';
import { BottomNav, TabType } from './components/BottomNav';
import { ExpenseList } from './components/ExpenseList';
import { ExpenseForm } from './components/ExpenseForm';
import { SummaryDashboard } from './components/SummaryDashboard';
import { CategoryGuideModal } from './components/CategoryGuideModal';
import { Calculator, Plus } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<TabType>('list');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [selectedGuideCategory, setSelectedGuideCategory] = useState<ExpenseCategory | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  // Chargement des dépenses depuis IndexedDB
  const loadExpenses = async () => {
    try {
      const data = await getAllExpenses();
      setExpenses(data);
    } catch (err) {
      console.error("Erreur de chargement IndexedDB:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const handleSaveExpense = async (expense: Expense) => {
    await saveExpense(expense);
    await loadExpenses();
    setEditingExpense(null);
    setActiveTab('list');
  };

  const handleDeleteExpense = async (id: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette dépense et son justificatif archivé ?")) {
      await deleteExpense(id);
      await loadExpenses();
    }
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setActiveTab('add');
  };

  const totalAmount = expenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 font-sans flex flex-col antialiased">
      {/* Header Mobile Sticky */}
      <Header totalAmount={totalAmount} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-md w-full mx-auto pb-6">
        {loading ? (
          <div className="p-8 text-center text-xs text-gray-500">
            Chargement de vos données d'archivage fiscal...
          </div>
        ) : (
          <>
            {activeTab === 'list' && (
              <ExpenseList
                expenses={expenses}
                onEdit={handleEditExpense}
                onDelete={handleDeleteExpense}
                onAddNew={() => {
                  setEditingExpense(null);
                  setActiveTab('add');
                }}
              />
            )}

            {activeTab === 'add' && (
              <ExpenseForm
                initialExpense={editingExpense}
                initialCategory={selectedGuideCategory}
                onSave={handleSaveExpense}
                onCancel={() => {
                  setEditingExpense(null);
                  setActiveTab('list');
                }}
              />
            )}

            {activeTab === 'summary' && (
              <SummaryDashboard
                expenses={expenses}
                onNavigateToGuide={() => setActiveTab('guide')}
              />
            )}

            {activeTab === 'guide' && (
              <CategoryGuideModal
                onSelectCategory={(cat) => {
                  setSelectedGuideCategory(cat);
                  setEditingExpense(null);
                  setActiveTab('add');
                }}
              />
            )}

            {activeTab === 'km_calc' && (
              <div className="pb-24 pt-2 px-4 max-w-md mx-auto space-y-4">
                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-france-blue border-b pb-2">
                    <Calculator className="w-5 h-5" />
                    <h2 className="font-bold text-base">Barème Kilométrique Impôts - Fiscale 2026</h2>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Le barème kilométrique officiel permet de déduire les frais de transport (carburant, assurance, amortissement, entretien). 
                  </p>
                  <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 text-xs text-blue-900 space-y-1">
                    <p className="font-semibold">• Majoration véhicule 100% électrique : +20%</p>
                    <p className="font-semibold">• Trajet domicile-travail : limité à 40 km / jour sans justificatif spécial</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedGuideCategory('km');
                      setEditingExpense(null);
                      setActiveTab('add');
                    }}
                    className="w-full py-3 bg-france-blue text-white rounded-xl text-xs font-bold shadow-md hover:bg-blue-900 transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Enregistrer un trajet kilométrique
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Bottom Bar Navigation Mobile */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'add' && activeTab !== 'add') {
            setEditingExpense(null);
          }
          setActiveTab(tab);
        }}
      />
    </div>
  );
}

export default App;

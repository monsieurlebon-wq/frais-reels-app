import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Expense } from '../types';

interface FraisReelsDB extends DBSchema {
  expenses: {
    key: string;
    value: Expense;
    indexes: {
      'by-date': string;
      'by-category': string;
    };
  };
}

const DB_NAME = 'FraisReelsDB';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<FraisReelsDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<FraisReelsDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const expenseStore = db.createObjectStore('expenses', {
          keyPath: 'id',
        });
        expenseStore.createIndex('by-date', 'date');
        expenseStore.createIndex('by-category', 'category');
      },
    });
  }
  return dbPromise;
}

export async function getAllExpenses(): Promise<Expense[]> {
  const db = await getDB();
  const expenses = await db.getAll('expenses');
  return expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getExpenseById(id: string): Promise<Expense | undefined> {
  const db = await getDB();
  return db.get('expenses', id);
}

export async function saveExpense(expense: Expense): Promise<string> {
  const db = await getDB();
  await db.put('expenses', expense);
  return expense.id;
}

export async function deleteExpense(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('expenses', id);
}

export async function clearAllExpenses(): Promise<void> {
  const db = await getDB();
  await db.clear('expenses');
}

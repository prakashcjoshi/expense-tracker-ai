import { Expense } from '@/types/expense';

const STORAGE_KEY = 'expense-tracker-data';

export function getExpenses(): Expense[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return [];
    }
    const expenses = JSON.parse(data);
    return Array.isArray(expenses) ? expenses : [];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

export function addExpense(expense: Omit<Expense, 'id' | 'createdAt'>): Expense {
  const expenses = getExpenses();
  const newExpense: Expense = {
    ...expense,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };

  expenses.push(newExpense);
  saveExpenses(expenses);
  return newExpense;
}

export function updateExpense(id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>): Expense | null {
  const expenses = getExpenses();
  const index = expenses.findIndex(exp => exp.id === id);

  if (index === -1) {
    return null;
  }

  expenses[index] = {
    ...expenses[index],
    ...updates,
  };

  saveExpenses(expenses);
  return expenses[index];
}

export function deleteExpense(id: string): boolean {
  const expenses = getExpenses();
  const filteredExpenses = expenses.filter(exp => exp.id !== id);

  if (filteredExpenses.length === expenses.length) {
    return false; // No expense was deleted
  }

  saveExpenses(filteredExpenses);
  return true;
}

export function clearAllExpenses(): void {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.removeItem(STORAGE_KEY);
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

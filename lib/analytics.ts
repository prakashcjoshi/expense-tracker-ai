import { Expense, ExpenseSummary, Category } from '@/types/expense';
import { isDateInCurrentMonth } from '@/utils/format';

export function calculateExpenseSummary(expenses: Expense[]): ExpenseSummary {
  // Calculate total spending
  const totalSpending = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Calculate monthly spending
  const monthlyExpenses = expenses.filter(expense => isDateInCurrentMonth(expense.date));
  const monthlySpending = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Calculate category breakdown
  const categoryTotals = new Map<Category, number>();
  expenses.forEach(expense => {
    const current = categoryTotals.get(expense.category) || 0;
    categoryTotals.set(expense.category, current + expense.amount);
  });

  const categoryBreakdown = Array.from(categoryTotals.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalSpending > 0 ? (amount / totalSpending) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Find top category
  const topCategory = categoryBreakdown.length > 0
    ? { category: categoryBreakdown[0].category, amount: categoryBreakdown[0].amount }
    : null;

  return {
    totalSpending,
    monthlySpending,
    topCategory,
    categoryBreakdown,
  };
}

export function getExpensesByDateRange(
  expenses: Expense[],
  startDate: string | null,
  endDate: string | null
): Expense[] {
  if (!startDate && !endDate) {
    return expenses;
  }

  return expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    if (start && expenseDate < start) {
      return false;
    }
    if (end && expenseDate > end) {
      return false;
    }
    return true;
  });
}

export function searchExpenses(expenses: Expense[], query: string): Expense[] {
  if (!query || query.trim() === '') {
    return expenses;
  }

  const lowerQuery = query.toLowerCase();
  return expenses.filter(expense =>
    expense.description.toLowerCase().includes(lowerQuery) ||
    expense.category.toLowerCase().includes(lowerQuery)
  );
}

export function exportToCSV(expenses: Expense[]): string {
  if (expenses.length === 0) {
    return 'No data to export';
  }

  const headers = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map(expense => [
    expense.date,
    expense.category,
    expense.amount.toString(),
    `"${expense.description.replace(/"/g, '""')}"`, // Escape quotes in description
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(',')),
  ].join('\n');

  return csvContent;
}

export function downloadCSV(expenses: Expense[], filename: string = 'expenses.csv'): void {
  const csvContent = exportToCSV(expenses);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

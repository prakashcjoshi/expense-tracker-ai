'use client';

import { useState, useEffect, useMemo } from 'react';
import { Expense, ExpenseFormData, ExpenseFilters, Category } from '@/types/expense';
import { getExpenses, addExpense, updateExpense, deleteExpense } from '@/lib/storage';
import { calculateExpenseSummary, getExpensesByDateRange, searchExpenses, downloadCSV } from '@/lib/analytics';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseList from '@/components/ExpenseList';
import SummaryCards from '@/components/SummaryCards';
import ExpenseChart from '@/components/ExpenseChart';
import ExpenseFiltersComponent from '@/components/ExpenseFilters';
import ExportModal from '@/components/ExportModal';

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const [filters, setFilters] = useState<ExpenseFilters>({
    dateRange: { startDate: null, endDate: null },
    category: 'all',
    searchQuery: '',
  });

  // Load expenses on mount
  useEffect(() => {
    const loadedExpenses = getExpenses();
    setExpenses(loadedExpenses);
    setLoading(false);
  }, []);

  // Filter and sort expenses
  const filteredExpenses = useMemo(() => {
    let result = [...expenses];

    // Apply search filter
    if (filters.searchQuery) {
      result = searchExpenses(result, filters.searchQuery);
    }

    // Apply category filter
    if (filters.category !== 'all') {
      result = result.filter(expense => expense.category === filters.category);
    }

    // Apply date range filter
    result = getExpensesByDateRange(result, filters.dateRange.startDate, filters.dateRange.endDate);

    // Sort by date (newest first)
    result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return result;
  }, [expenses, filters]);

  // Calculate summary based on filtered expenses
  const summary = useMemo(() => {
    return calculateExpenseSummary(filteredExpenses);
  }, [filteredExpenses]);

  const handleAddExpense = (formData: ExpenseFormData) => {
    const newExpense = addExpense({
      date: new Date(formData.date).toISOString(),
      amount: parseFloat(formData.amount),
      category: formData.category,
      description: formData.description,
    });

    setExpenses(prev => [newExpense, ...prev]);
    setShowForm(false);
  };

  const handleUpdateExpense = (formData: ExpenseFormData) => {
    if (!editingExpense) return;

    const updated = updateExpense(editingExpense.id, {
      date: new Date(formData.date).toISOString(),
      amount: parseFloat(formData.amount),
      category: formData.category,
      description: formData.description,
    });

    if (updated) {
      setExpenses(prev => prev.map(exp => exp.id === updated.id ? updated : exp));
    }

    setEditingExpense(null);
  };

  const handleDeleteExpense = (id: string) => {
    const success = deleteExpense(id);
    if (success) {
      setExpenses(prev => prev.filter(exp => exp.id !== id));
    }
  };

  const handleEditClick = (expense: Expense) => {
    setEditingExpense(expense);
    setShowForm(false);
  };

  const handleCancelEdit = () => {
    setEditingExpense(null);
  };

  const handleExportCSV = () => {
    const timestamp = new Date().toISOString().split('T')[0];
    downloadCSV(filteredExpenses, `expenses-${timestamp}.csv`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Expense Tracker</h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Manage your personal finances with ease
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowExportModal(true)}
                disabled={expenses.length === 0}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export Data
              </button>
              <button
                onClick={() => {
                  setShowForm(!showForm);
                  setEditingExpense(null);
                }}
                className="inline-flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                {showForm ? 'Cancel' : 'Add Expense'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <SummaryCards summary={summary} />

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Form and Chart */}
          <div className="lg:col-span-1 space-y-8">
            {/* Expense Form */}
            {(showForm || editingExpense) && (
              <ExpenseForm
                onSubmit={editingExpense ? handleUpdateExpense : handleAddExpense}
                onCancel={editingExpense ? handleCancelEdit : () => setShowForm(false)}
                initialData={editingExpense || undefined}
                isEditing={!!editingExpense}
              />
            )}

            {/* Chart */}
            {!showForm && !editingExpense && <ExpenseChart summary={summary} />}
          </div>

          {/* Right Column - Filters and List */}
          <div className="lg:col-span-2 space-y-6">
            {/* Filters */}
            <ExpenseFiltersComponent
              filters={filters}
              onFilterChange={setFilters}
              onExport={handleExportCSV}
              expenseCount={filteredExpenses.length}
            />

            {/* Expense List */}
            <ExpenseList
              expenses={filteredExpenses}
              onEdit={handleEditClick}
              onDelete={handleDeleteExpense}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-800 mt-16 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            Expense Tracker - Built with Next.js 14 and TypeScript
          </p>
        </div>
      </footer>

      {/* Export Modal */}
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        expenses={expenses}
      />
    </div>
  );
}

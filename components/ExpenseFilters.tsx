'use client';

import { Category, ExpenseFilters as Filters } from '@/types/expense';
import { formatDateForInput } from '@/utils/format';

interface ExpenseFiltersProps {
  filters: Filters;
  onFilterChange: (filters: Filters) => void;
  onExport: () => void;
  expenseCount: number;
}

export default function ExpenseFilters({ filters, onFilterChange, onExport, expenseCount }: ExpenseFiltersProps) {
  const categories = ['all', ...Object.values(Category)];

  const handleSearchChange = (query: string) => {
    onFilterChange({ ...filters, searchQuery: query });
  };

  const handleCategoryChange = (category: string) => {
    onFilterChange({
      ...filters,
      category: category === 'all' ? 'all' : category as Category
    });
  };

  const handleStartDateChange = (date: string) => {
    onFilterChange({
      ...filters,
      dateRange: { ...filters.dateRange, startDate: date || null },
    });
  };

  const handleEndDateChange = (date: string) => {
    onFilterChange({
      ...filters,
      dateRange: { ...filters.dateRange, endDate: date || null },
    });
  };

  const handleClearFilters = () => {
    onFilterChange({
      dateRange: { startDate: null, endDate: null },
      category: 'all',
      searchQuery: '',
    });
  };

  const hasActiveFilters =
    filters.searchQuery !== '' ||
    filters.category !== 'all' ||
    filters.dateRange.startDate !== null ||
    filters.dateRange.endDate !== null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Expense List ({expenseCount})
        </h2>
        <button
          onClick={onExport}
          disabled={expenseCount === 0}
          className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by description or category..."
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
          />
        </div>
      </div>

      {/* Filters Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Start Date Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            From Date
          </label>
          <input
            type="date"
            value={filters.dateRange.startDate ? formatDateForInput(filters.dateRange.startDate) : ''}
            onChange={(e) => handleStartDateChange(e.target.value)}
            max={formatDateForInput(new Date().toISOString())}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
          />
        </div>

        {/* End Date Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            To Date
          </label>
          <input
            type="date"
            value={filters.dateRange.endDate ? formatDateForInput(filters.dateRange.endDate) : ''}
            onChange={(e) => handleEndDateChange(e.target.value)}
            max={formatDateForInput(new Date().toISOString())}
            min={filters.dateRange.startDate ? formatDateForInput(filters.dateRange.startDate) : undefined}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
          />
        </div>
      </div>

      {/* Clear Filters Button */}
      {hasActiveFilters && (
        <div className="mt-4">
          <button
            onClick={handleClearFilters}
            className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 font-medium"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}

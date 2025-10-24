'use client';

import { useState, useEffect } from 'react';
import { Category, ExpenseFormData, Expense } from '@/types/expense';
import { validateExpenseForm, hasValidationErrors, ValidationErrors } from '@/utils/validation';
import { formatDateForInput } from '@/utils/format';

interface ExpenseFormProps {
  onSubmit: (formData: ExpenseFormData) => void;
  onCancel?: () => void;
  initialData?: Expense;
  isEditing?: boolean;
}

export default function ExpenseForm({ onSubmit, onCancel, initialData, isEditing = false }: ExpenseFormProps) {
  const [formData, setFormData] = useState<ExpenseFormData>({
    date: initialData ? formatDateForInput(initialData.date) : formatDateForInput(new Date().toISOString()),
    amount: initialData ? initialData.amount.toString() : '',
    category: initialData?.category || Category.OTHER,
    description: initialData?.description || '',
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const handleChange = (field: keyof ExpenseFormData, value: string | Category) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field as keyof ValidationErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleBlur = (field: keyof ExpenseFormData) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      date: true,
      amount: true,
      category: true,
      description: true,
    });

    // Validate form
    const validationErrors = validateExpenseForm(formData);
    setErrors(validationErrors);

    if (!hasValidationErrors(validationErrors)) {
      onSubmit(formData);
      // Reset form if not editing
      if (!isEditing) {
        setFormData({
          date: formatDateForInput(new Date().toISOString()),
          amount: '',
          category: Category.OTHER,
          description: '',
        });
        setTouched({});
      }
    }
  };

  const categories = Object.values(Category);

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        {isEditing ? 'Edit Expense' : 'Add New Expense'}
      </h2>

      {/* Date Input */}
      <div>
        <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Date <span className="text-red-500">*</span>
        </label>
        <input
          type="date"
          id="date"
          value={formData.date}
          onChange={(e) => handleChange('date', e.target.value)}
          onBlur={() => handleBlur('date')}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-slate-700 dark:text-white ${
            touched.date && errors.date ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
          }`}
          max={formatDateForInput(new Date().toISOString())}
        />
        {touched.date && errors.date && (
          <p className="mt-1 text-sm text-red-500">{errors.date}</p>
        )}
      </div>

      {/* Amount Input */}
      <div>
        <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Amount <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-3 top-2 text-gray-500 dark:text-gray-400">$</span>
          <input
            type="number"
            id="amount"
            value={formData.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
            onBlur={() => handleBlur('amount')}
            placeholder="0.00"
            step="0.01"
            className={`w-full pl-8 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-slate-700 dark:text-white ${
              touched.amount && errors.amount ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            }`}
          />
        </div>
        {touched.amount && errors.amount && (
          <p className="mt-1 text-sm text-red-500">{errors.amount}</p>
        )}
      </div>

      {/* Category Select */}
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Category <span className="text-red-500">*</span>
        </label>
        <select
          id="category"
          value={formData.category}
          onChange={(e) => handleChange('category', e.target.value as Category)}
          onBlur={() => handleBlur('category')}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-slate-700 dark:text-white ${
            touched.category && errors.category ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
          }`}
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        {touched.category && errors.category && (
          <p className="mt-1 text-sm text-red-500">{errors.category}</p>
        )}
      </div>

      {/* Description Input */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          onBlur={() => handleBlur('description')}
          placeholder="Enter expense description..."
          rows={3}
          maxLength={200}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-slate-700 dark:text-white ${
            touched.description && errors.description ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
          }`}
        />
        <div className="flex justify-between mt-1">
          {touched.description && errors.description ? (
            <p className="text-sm text-red-500">{errors.description}</p>
          ) : (
            <span></span>
          )}
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {formData.description.length}/200
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        >
          {isEditing ? 'Update Expense' : 'Add Expense'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-200 hover:bg-gray-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-800 dark:text-white font-medium py-2 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

import { ExpenseFormData } from '@/types/expense';

export interface ValidationErrors {
  amount?: string;
  date?: string;
  description?: string;
  category?: string;
}

export function validateExpenseForm(formData: ExpenseFormData): ValidationErrors {
  const errors: ValidationErrors = {};

  // Validate amount
  const amount = parseFloat(formData.amount);
  if (!formData.amount || formData.amount.trim() === '') {
    errors.amount = 'Amount is required';
  } else if (isNaN(amount)) {
    errors.amount = 'Amount must be a valid number';
  } else if (amount <= 0) {
    errors.amount = 'Amount must be greater than 0';
  } else if (amount > 1000000) {
    errors.amount = 'Amount must be less than $1,000,000';
  }

  // Validate date
  if (!formData.date) {
    errors.date = 'Date is required';
  } else {
    const date = new Date(formData.date);
    const now = new Date();
    if (isNaN(date.getTime())) {
      errors.date = 'Invalid date';
    } else if (date > now) {
      errors.date = 'Date cannot be in the future';
    }
  }

  // Validate description
  if (!formData.description || formData.description.trim() === '') {
    errors.description = 'Description is required';
  } else if (formData.description.length > 200) {
    errors.description = 'Description must be less than 200 characters';
  }

  // Validate category
  if (!formData.category) {
    errors.category = 'Category is required';
  }

  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

import { Expense } from '@/types/expense';
import { formatDate, formatCurrency } from '@/utils/format';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  startDate: string | null;
  endDate: string | null;
  categories: string[];
}

// CSV Export
export function generateCSV(expenses: Expense[]): string {
  if (expenses.length === 0) {
    return '';
  }

  const headers = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map(expense => [
    formatDate(expense.date),
    expense.category,
    expense.amount.toFixed(2),
    `"${expense.description.replace(/"/g, '""')}"`,
  ]);

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
}

// JSON Export
export function generateJSON(expenses: Expense[]): string {
  const exportData = {
    exportDate: new Date().toISOString(),
    recordCount: expenses.length,
    expenses: expenses.map(expense => ({
      date: expense.date,
      category: expense.category,
      amount: expense.amount,
      description: expense.description,
    })),
  };

  return JSON.stringify(exportData, null, 2);
}

// PDF Export (Simple text-based PDF)
export function generatePDF(expenses: Expense[]): Blob {
  // Create a simple PDF using jsPDF-like approach
  // For a real implementation, you'd use jsPDF or pdfmake
  // Here we'll create a simple text representation

  let content = `EXPENSE TRACKER - EXPORT REPORT\n`;
  content += `Generated: ${new Date().toLocaleString()}\n`;
  content += `Total Records: ${expenses.length}\n`;
  content += `\n${'='.repeat(80)}\n\n`;

  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  content += `SUMMARY\n`;
  content += `-`.repeat(80) + '\n';
  content += `Total Amount: ${formatCurrency(totalAmount)}\n`;
  content += `\n`;

  content += `EXPENSE DETAILS\n`;
  content += `-`.repeat(80) + '\n\n';

  expenses.forEach((expense, index) => {
    content += `${index + 1}. ${formatDate(expense.date)}\n`;
    content += `   Category: ${expense.category}\n`;
    content += `   Amount: ${formatCurrency(expense.amount)}\n`;
    content += `   Description: ${expense.description}\n`;
    content += `\n`;
  });

  content += `${'='.repeat(80)}\n`;
  content += `End of Report\n`;

  return new Blob([content], { type: 'application/pdf' });
}

// Download file
export function downloadFile(content: string | Blob, filename: string, format: ExportFormat): void {
  let blob: Blob;
  let mimeType: string;

  if (content instanceof Blob) {
    blob = content;
  } else {
    switch (format) {
      case 'csv':
        mimeType = 'text/csv;charset=utf-8;';
        break;
      case 'json':
        mimeType = 'application/json;charset=utf-8;';
        break;
      case 'pdf':
        mimeType = 'application/pdf;charset=utf-8;';
        break;
      default:
        mimeType = 'text/plain;charset=utf-8;';
    }
    blob = new Blob([content], { type: mimeType });
  }

  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Filter expenses based on export options
export function filterExpensesForExport(
  expenses: Expense[],
  options: Partial<ExportOptions>
): Expense[] {
  let filtered = [...expenses];

  // Filter by date range
  if (options.startDate || options.endDate) {
    filtered = filtered.filter(expense => {
      const expenseDate = new Date(expense.date);
      const start = options.startDate ? new Date(options.startDate) : null;
      const end = options.endDate ? new Date(options.endDate) : null;

      if (start && expenseDate < start) return false;
      if (end && expenseDate > end) return false;
      return true;
    });
  }

  // Filter by categories
  if (options.categories && options.categories.length > 0) {
    filtered = filtered.filter(expense =>
      options.categories!.includes(expense.category)
    );
  }

  // Sort by date
  filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return filtered;
}

// Execute export
export async function executeExport(
  expenses: Expense[],
  options: ExportOptions
): Promise<void> {
  return new Promise((resolve) => {
    // Simulate processing time for realistic UX
    setTimeout(() => {
      const filteredExpenses = filterExpensesForExport(expenses, options);
      let content: string | Blob;

      switch (options.format) {
        case 'csv':
          content = generateCSV(filteredExpenses);
          break;
        case 'json':
          content = generateJSON(filteredExpenses);
          break;
        case 'pdf':
          content = generatePDF(filteredExpenses);
          break;
        default:
          content = generateCSV(filteredExpenses);
      }

      const extension = options.format === 'pdf' ? 'pdf' : options.format;
      const filename = options.filename || `expenses-export.${extension}`;
      const finalFilename = filename.includes('.') ? filename : `${filename}.${extension}`;

      downloadFile(content, finalFilename, options.format);
      resolve();
    }, 800); // Simulate processing delay
  });
}

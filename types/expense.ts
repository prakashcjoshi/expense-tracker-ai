export enum Category {
  FOOD = 'Food',
  TRANSPORTATION = 'Transportation',
  ENTERTAINMENT = 'Entertainment',
  SHOPPING = 'Shopping',
  BILLS = 'Bills',
  OTHER = 'Other',
}

export interface Expense {
  id: string;
  date: string; // ISO date string
  amount: number;
  category: Category;
  description: string;
  createdAt: string; // ISO date string
}

export interface ExpenseFormData {
  date: string;
  amount: string;
  category: Category;
  description: string;
}

export interface ExpenseSummary {
  totalSpending: number;
  monthlySpending: number;
  topCategory: {
    category: Category;
    amount: number;
  } | null;
  categoryBreakdown: {
    category: Category;
    amount: number;
    percentage: number;
  }[];
}

export interface DateRange {
  startDate: string | null;
  endDate: string | null;
}

export interface ExpenseFilters {
  dateRange: DateRange;
  category: Category | 'all';
  searchQuery: string;
}

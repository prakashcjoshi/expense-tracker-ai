import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatDate(dateString: string): string {
  try {
    const date = parseISO(dateString);
    return format(date, 'MMM dd, yyyy');
  } catch {
    return dateString;
  }
}

export function formatDateForInput(dateString: string): string {
  try {
    const date = parseISO(dateString);
    return format(date, 'yyyy-MM-dd');
  } catch {
    return '';
  }
}

export function getCurrentMonth(): { start: string; end: string } {
  const now = new Date();
  return {
    start: startOfMonth(now).toISOString(),
    end: endOfMonth(now).toISOString(),
  };
}

export function isDateInCurrentMonth(dateString: string): boolean {
  try {
    const date = parseISO(dateString);
    const { start, end } = getCurrentMonth();
    return isWithinInterval(date, {
      start: parseISO(start),
      end: parseISO(end),
    });
  } catch {
    return false;
  }
}

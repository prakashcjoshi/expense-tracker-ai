import { Expense } from '@/types/expense';

export type ExportDestination = 'email' | 'google-sheets' | 'dropbox' | 'onedrive' | 'download' | 'share-link';
export type ExportTemplate = 'tax-report' | 'monthly-summary' | 'category-analysis' | 'detailed-list' | 'custom';
export type ScheduleFrequency = 'daily' | 'weekly' | 'monthly' | 'none';

export interface ExportHistory {
  id: string;
  timestamp: string;
  destination: ExportDestination;
  template: ExportTemplate;
  recordCount: number;
  totalAmount: number;
  status: 'success' | 'pending' | 'failed';
  shareLink?: string;
}

export interface ExportTemplate {
  id: ExportTemplate;
  name: string;
  description: string;
  icon: string;
  format: 'csv' | 'json' | 'pdf';
  includeFields: string[];
}

export interface CloudIntegration {
  id: ExportDestination;
  name: string;
  icon: string;
  connected: boolean;
  description: string;
  color: string;
}

export interface ScheduledExport {
  id: string;
  template: ExportTemplate;
  destination: ExportDestination;
  frequency: ScheduleFrequency;
  enabled: boolean;
  lastRun?: string;
  nextRun?: string;
}

// Export Templates
export const exportTemplates: ExportTemplate[] = [
  {
    id: 'tax-report',
    name: 'Tax Report',
    description: 'Organized by category with totals for tax filing',
    icon: '📊',
    format: 'pdf',
    includeFields: ['date', 'category', 'amount', 'description'],
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    description: 'High-level overview grouped by month',
    icon: '📅',
    format: 'pdf',
    includeFields: ['month', 'category', 'total'],
  },
  {
    id: 'category-analysis',
    name: 'Category Analysis',
    description: 'Spending breakdown with charts and percentages',
    icon: '📈',
    format: 'pdf',
    includeFields: ['category', 'amount', 'percentage', 'trend'],
  },
  {
    id: 'detailed-list',
    name: 'Detailed List',
    description: 'Complete expense list with all details',
    icon: '📋',
    format: 'csv',
    includeFields: ['date', 'category', 'amount', 'description', 'id'],
  },
  {
    id: 'custom',
    name: 'Custom Export',
    description: 'Choose your own format and fields',
    icon: '⚙️',
    format: 'csv',
    includeFields: [],
  },
];

// Cloud Integrations
export const cloudIntegrations: CloudIntegration[] = [
  {
    id: 'email',
    name: 'Email',
    icon: '📧',
    connected: false,
    description: 'Send exports directly to your email',
    color: 'blue',
  },
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    icon: '📊',
    connected: false,
    description: 'Export to Google Sheets for analysis',
    color: 'green',
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    icon: '📦',
    connected: false,
    description: 'Auto-sync to your Dropbox folder',
    color: 'blue',
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    icon: '☁️',
    connected: false,
    description: 'Backup to Microsoft OneDrive',
    color: 'blue',
  },
];

// Export History Storage
const HISTORY_KEY = 'expense-export-history';
const INTEGRATIONS_KEY = 'expense-cloud-integrations';
const SCHEDULES_KEY = 'expense-scheduled-exports';

export function getExportHistory(): ExportHistory[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function addExportHistory(history: Omit<ExportHistory, 'id' | 'timestamp'>): ExportHistory {
  const newHistory: ExportHistory = {
    ...history,
    id: `export-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
  };

  const histories = getExportHistory();
  histories.unshift(newHistory); // Add to beginning

  // Keep only last 50
  const trimmed = histories.slice(0, 50);

  if (typeof window !== 'undefined') {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  }

  return newHistory;
}

export function getConnectedIntegrations(): CloudIntegration[] {
  if (typeof window === 'undefined') return cloudIntegrations;
  try {
    const data = localStorage.getItem(INTEGRATIONS_KEY);
    return data ? JSON.parse(data) : cloudIntegrations;
  } catch {
    return cloudIntegrations;
  }
}

export function toggleIntegration(integrationId: ExportDestination): void {
  const integrations = getConnectedIntegrations();
  const updated = integrations.map(int =>
    int.id === integrationId ? { ...int, connected: !int.connected } : int
  );

  if (typeof window !== 'undefined') {
    localStorage.setItem(INTEGRATIONS_KEY, JSON.stringify(updated));
  }
}

export function getScheduledExports(): ScheduledExport[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(SCHEDULES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveScheduledExport(schedule: Omit<ScheduledExport, 'id'>): ScheduledExport {
  const newSchedule: ScheduledExport = {
    ...schedule,
    id: `schedule-${Date.now()}`,
  };

  const schedules = getScheduledExports();
  schedules.push(newSchedule);

  if (typeof window !== 'undefined') {
    localStorage.setItem(SCHEDULES_KEY, JSON.stringify(schedules));
  }

  return newSchedule;
}

export function deleteScheduledExport(id: string): void {
  const schedules = getScheduledExports();
  const updated = schedules.filter(s => s.id !== id);

  if (typeof window !== 'undefined') {
    localStorage.setItem(SCHEDULES_KEY, JSON.stringify(updated));
  }
}

export function toggleScheduledExport(id: string): void {
  const schedules = getScheduledExports();
  const updated = schedules.map(s =>
    s.id === id ? { ...s, enabled: !s.enabled } : s
  );

  if (typeof window !== 'undefined') {
    localStorage.setItem(SCHEDULES_KEY, JSON.stringify(updated));
  }
}

// Generate shareable link (simulated)
export function generateShareLink(expenses: Expense[]): string {
  const hash = btoa(JSON.stringify({
    count: expenses.length,
    timestamp: Date.now(),
  })).substring(0, 16);

  return `https://expense-share.app/view/${hash}`;
}

// Generate QR Code data URL (simulated with a simple placeholder)
export function generateQRCode(data: string): string {
  // In a real app, use qrcode.react or similar
  // This is a placeholder SVG
  const encoded = encodeURIComponent(data);
  return `data:image/svg+xml,${encoded}`;
}

// Simulate cloud export
export async function executeCloudExport(
  destination: ExportDestination,
  template: ExportTemplate,
  expenses: Expense[]
): Promise<ExportHistory> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);

  const history: Omit<ExportHistory, 'id' | 'timestamp'> = {
    destination,
    template,
    recordCount: expenses.length,
    totalAmount,
    status: 'success',
  };

  // Add share link if applicable
  if (destination === 'share-link') {
    history.shareLink = generateShareLink(expenses);
  }

  return addExportHistory(history);
}

'use client';

import { useState, useEffect } from 'react';
import { Expense } from '@/types/expense';
import {
  ExportHistory,
  CloudIntegration,
  ScheduledExport,
  exportTemplates,
  getExportHistory,
  getConnectedIntegrations,
  getScheduledExports,
  toggleIntegration,
  executeCloudExport,
  generateShareLink,
  saveScheduledExport,
  deleteScheduledExport,
  toggleScheduledExport,
  ExportDestination,
  ExportTemplate as ExportTemplateType,
  ScheduleFrequency,
} from '@/lib/cloudExport';
import { formatDate, formatCurrency } from '@/utils/format';

interface ExportCenterProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

type Tab = 'quick' | 'integrations' | 'history' | 'scheduled';

export default function ExportCenter({ isOpen, onClose, expenses }: ExportCenterProps) {
  const [activeTab, setActiveTab] = useState<Tab>('quick');
  const [history, setHistory] = useState<ExportHistory[]>([]);
  const [integrations, setIntegrations] = useState<CloudIntegration[]>([]);
  const [schedules, setSchedules] = useState<ScheduledExport[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [shareLink, setShareLink] = useState<string>('');
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setHistory(getExportHistory());
      setIntegrations(getConnectedIntegrations());
      setSchedules(getScheduledExports());
    }
  }, [isOpen]);

  const handleTemplateExport = async (template: ExportTemplateType, destination: ExportDestination) => {
    setIsExporting(true);
    try {
      const result = await executeCloudExport(destination, template, expenses);
      setHistory(getExportHistory());

      if (result.shareLink) {
        setShareLink(result.shareLink);
        setShowQR(true);
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleToggleIntegration = (id: ExportDestination) => {
    toggleIntegration(id);
    setIntegrations(getConnectedIntegrations());
  };

  const handleGenerateShareLink = () => {
    const link = generateShareLink(expenses);
    setShareLink(link);
    setShowQR(true);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink);
  };

  const handleAddSchedule = () => {
    const newSchedule = saveScheduledExport({
      template: 'monthly-summary',
      destination: 'email',
      frequency: 'monthly',
      enabled: true,
    });
    setSchedules(getScheduledExports());
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-2 mr-3">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Export Center</h2>
              <p className="text-sm text-blue-100">Cloud-powered data exports and integrations</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isExporting}
            className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-all disabled:opacity-50"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-gray-100 dark:bg-slate-900 px-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex gap-1">
            {[
              { id: 'quick', label: 'Quick Export', icon: '⚡' },
              { id: 'integrations', label: 'Integrations', icon: '🔌' },
              { id: 'history', label: 'History', icon: '📜' },
              { id: 'scheduled', label: 'Scheduled', icon: '⏰' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`px-6 py-3 font-medium text-sm transition-all relative ${
                  activeTab === tab.id
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"></div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Quick Export Tab */}
          {activeTab === 'quick' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Export Templates</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Choose a pre-configured template for your export
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {exportTemplates.map((template) => (
                  <div
                    key={template.id}
                    className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-5 hover:border-blue-400 dark:hover:border-blue-600 transition-all hover:shadow-lg group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center">
                        <span className="text-3xl mr-3">{template.icon}</span>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">{template.name}</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{template.format.toUpperCase()}</p>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{template.description}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleTemplateExport(template.id, 'download')}
                        disabled={isExporting || expenses.length === 0}
                        className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Export
                      </button>
                      <button
                        onClick={() => handleTemplateExport(template.id, 'email')}
                        disabled={isExporting || expenses.length === 0}
                        className="px-4 py-2 border-2 border-gray-300 dark:border-gray-600 hover:border-blue-500 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg transition-colors"
                        title="Email this export"
                      >
                        📧
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Share Section */}
              <div className="mt-8 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-6">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center">
                  <span className="text-xl mr-2">🔗</span>
                  Generate Shareable Link
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Create a secure, shareable link to your expense data
                </p>
                <button
                  onClick={handleGenerateShareLink}
                  disabled={expenses.length === 0}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
                >
                  Generate Link & QR Code
                </button>

                {shareLink && showQR && (
                  <div className="mt-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-purple-200 dark:border-purple-700">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Shareable Link:</span>
                      <button
                        onClick={handleCopyLink}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Copy
                      </button>
                    </div>
                    <div className="bg-gray-50 dark:bg-slate-900 rounded p-2 text-xs font-mono text-gray-700 dark:text-gray-300 break-all">
                      {shareLink}
                    </div>
                    <div className="mt-3 flex justify-center">
                      <div className="w-32 h-32 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center">
                        <span className="text-4xl">📱</span>
                      </div>
                    </div>
                    <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-2">
                      Scan QR code to view expenses
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Integrations Tab */}
          {activeTab === 'integrations' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Cloud Integrations</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Connect your favorite services for automatic exports
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {integrations.map((integration) => (
                  <div
                    key={integration.id}
                    className={`border-2 rounded-xl p-6 transition-all ${
                      integration.connected
                        ? 'border-green-400 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center">
                        <span className="text-4xl mr-3">{integration.icon}</span>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">{integration.name}</h4>
                          {integration.connected && (
                            <span className="inline-flex items-center text-xs font-medium text-green-700 dark:text-green-400 mt-1">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-1.5"></span>
                              Connected
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{integration.description}</p>
                    <button
                      onClick={() => handleToggleIntegration(integration.id)}
                      className={`w-full px-4 py-2 font-medium rounded-lg transition-colors ${
                        integration.connected
                          ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      {integration.connected ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Export History</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  View your recent export activity
                </p>
              </div>

              {history.length === 0 ? (
                <div className="text-center py-12">
                  <span className="text-6xl mb-4 block">📭</span>
                  <p className="text-gray-500 dark:text-gray-400">No export history yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center flex-1">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                            item.status === 'success' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-800'
                          }`}>
                            {item.status === 'success' ? '✓' : '⏳'}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900 dark:text-white capitalize">
                                {item.template.replace('-', ' ')}
                              </span>
                              <span className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
                                {item.destination.replace('-', ' ')}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                              {item.recordCount} records • {formatCurrency(item.totalAmount)} • {formatDate(item.timestamp)}
                            </div>
                          </div>
                        </div>
                        {item.shareLink && (
                          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                            View Link
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Scheduled Tab */}
          {activeTab === 'scheduled' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Scheduled Exports</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Automate your exports with recurring schedules
                  </p>
                </div>
                <button
                  onClick={handleAddSchedule}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                  <span>+</span> Add Schedule
                </button>
              </div>

              {schedules.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
                  <span className="text-6xl mb-4 block">⏰</span>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">No scheduled exports</p>
                  <button
                    onClick={handleAddSchedule}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                  >
                    Create Your First Schedule
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {schedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center flex-1">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center mr-4 ${
                          schedule.enabled ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-gray-100 dark:bg-gray-800'
                        }`}>
                          <span className="text-2xl">⏰</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900 dark:text-white capitalize">
                              {schedule.template.replace('-', ' ')}
                            </span>
                            <span className="text-xs px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full">
                              {schedule.frequency}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            To: {schedule.destination.replace('-', ' ')} • Next run: {schedule.nextRun || 'Not scheduled'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleScheduledExport(schedule.id)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            schedule.enabled ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              schedule.enabled ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <button
                          onClick={() => {
                            deleteScheduledExport(schedule.id);
                            setSchedules(getScheduledExports());
                          }}
                          className="text-red-600 hover:text-red-700"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 dark:bg-slate-900 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {expenses.length} expenses available • Powered by Cloud Exports
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-800 dark:text-white font-medium rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

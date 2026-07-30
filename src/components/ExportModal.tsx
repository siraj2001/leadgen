import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { BusinessLead } from '../types';
import { Download, FileSpreadsheet, FileText, Check, X, ShieldCheck } from 'lucide-react';

interface ExportModalProps {
  leads: BusinessLead[];
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ leads, onClose }) => {
  const [fileFormat, setFileFormat] = useState<'xlsx' | 'csv'>('xlsx');
  const [includeOnlyHighDemand, setIncludeOnlyHighDemand] = useState<boolean>(false);

  const leadsToExport = includeOnlyHighDemand
    ? leads.filter((l) => l.leadScore >= 80)
    : leads;

  const handleExport = () => {
    if (leadsToExport.length === 0) return;

    // Prepare table row objects mapping exactly to user requested columns:
    // Business Name, Industry, Website, Email, Phone, City, Lead Score, Priority, Recommended Services, Google Maps Link
    const dataRows = leadsToExport.map((lead) => ({
      'Business Name': lead.name,
      'Industry': lead.industry || lead.category,
      'Website': lead.website || (lead.hasWebsite ? 'Active' : 'Missing'),
      'Email': lead.email || 'N/A',
      'Phone': lead.phone || 'N/A',
      'City': lead.city + (lead.state ? `, ${lead.state}` : ''),
      'Lead Score': lead.leadScore,
      'Priority': lead.priority,
      'Recommended Services': (lead.recommendedServices || []).join('; '),
      'Google Maps Link': lead.googleMapsUrl,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Qualified Leads');

    const timestamp = new Date().toISOString().slice(0, 10);
    const filename = `AI_Leads_Export_${timestamp}.${fileFormat}`;

    if (fileFormat === 'csv') {
      XLSX.writeFile(workbook, filename, { bookType: 'csv' });
    } else {
      XLSX.writeFile(workbook, filename, { bookType: 'xlsx' });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-5 sm:p-6 shadow-2xl transition-colors space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 shrink-0">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Export Qualified Leads</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Export structured dataset for CRM &amp; outreach</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition"
            aria-label="Close export modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Format Options */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Select File Format
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFileFormat('xlsx')}
              className={`p-3.5 rounded-xl border text-left flex items-center space-x-3 transition cursor-pointer ${
                fileFormat === 'xlsx'
                  ? 'bg-indigo-50 dark:bg-indigo-950/80 border-indigo-500 text-indigo-900 dark:text-indigo-200 font-bold'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              <FileSpreadsheet className="h-5 w-5 text-emerald-600 shrink-0" />
              <div>
                <div className="text-xs font-bold">Excel (.xlsx)</div>
                <div className="text-[10px] text-slate-500">Formatted Spreadsheet</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFileFormat('csv')}
              className={`p-3.5 rounded-xl border text-left flex items-center space-x-3 transition cursor-pointer ${
                fileFormat === 'csv'
                  ? 'bg-indigo-50 dark:bg-indigo-950/80 border-indigo-500 text-indigo-900 dark:text-indigo-200 font-bold'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              <FileText className="h-5 w-5 text-blue-600 shrink-0" />
              <div>
                <div className="text-xs font-bold">CSV (.csv)</div>
                <div className="text-[10px] text-slate-500">Plain Text Table</div>
              </div>
            </button>
          </div>
        </div>

        {/* Filter Checkbox */}
        <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeOnlyHighDemand}
              onChange={(e) => setIncludeOnlyHighDemand(e.target.checked)}
              className="accent-indigo-600 rounded cursor-pointer"
            />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Only export High Demand leads (Score 80+)
            </span>
          </label>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-5">
            Will export <strong className="text-slate-900 dark:text-white">{leadsToExport.length}</strong> out of {leads.length} available leads.
          </p>
        </div>

        {/* Download Button */}
        <div className="flex items-center space-x-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer flex items-center justify-center"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={leadsToExport.length === 0}
            className="flex-1 min-h-[44px] py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition flex items-center justify-center space-x-2 cursor-pointer shadow-md shadow-indigo-600/20"
          >
            <Download className="h-4 w-4" />
            <span>Download .{fileFormat.toUpperCase()}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

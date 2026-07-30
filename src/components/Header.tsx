import React, { useState } from 'react';
import { Sparkles, Download, Plus, Moon, Sun, Database, Menu, X, LogOut } from 'lucide-react';

interface HeaderProps {
  totalLeads: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenExportModal: () => void;
  onOpenAddModal: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalLeads,
  darkMode,
  onToggleDarkMode,
  onOpenExportModal,
  onOpenAddModal,
  onSignOut,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 sm:h-9 sm:w-9 rounded-xl flex items-center justify-center shrink-0 overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700">
            <img src="/dp1.png" alt="LEADGEN AI Logo" className="h-full w-full object-cover" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                LEADGEN AI
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800">
                PRO
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              Discover, rank, and score commercial business prospects
            </p>
          </div>
        </div>

        {/* Desktop Center / Stats Counter */}
        <div className="hidden lg:flex items-center space-x-2 bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
          <Database className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Active Dataset:
          </span>
          <span className="text-xs font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md shadow-2xs">
            {totalLeads} {totalLeads === 1 ? 'Lead' : 'Leads'}
          </span>
        </div>

        {/* Right Desktop Actions */}
        <div className="hidden md:flex items-center space-x-2.5">
          {/* Explicit Light / Dark Mode Segmented Selector */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => darkMode && onToggleDarkMode()}
              className={`min-h-[36px] px-2.5 py-1 text-xs font-medium rounded-md flex items-center space-x-1.5 transition cursor-pointer ${
                !darkMode
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-200'
              }`}
              title="Light Mode"
            >
              <Sun className={`h-3.5 w-3.5 ${!darkMode ? 'text-amber-500' : 'text-slate-400'}`} />
              <span>Light</span>
            </button>
            <button
              onClick={() => !darkMode && onToggleDarkMode()}
              className={`min-h-[36px] px-2.5 py-1 text-xs font-medium rounded-md flex items-center space-x-1.5 transition cursor-pointer ${
                darkMode
                  ? 'bg-slate-900 text-white shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Dark Mode"
            >
              <Moon className={`h-3.5 w-3.5 ${darkMode ? 'text-blue-400' : 'text-slate-400'}`} />
              <span>Dark</span>
            </button>
          </div>

          {/* Add Custom Lead */}
          <button
            onClick={onOpenAddModal}
            className="min-h-[44px] inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition cursor-pointer shadow-2xs"
          >
            <Plus className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span>Add Lead</span>
          </button>

          {/* Export Button */}
          <button
            onClick={onOpenExportModal}
            className="min-h-[44px] inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export Results</span>
          </button>

          {/* Sign Out Button */}
          <button
            onClick={onSignOut}
            className="min-h-[44px] inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-medium rounded-lg text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30 transition cursor-pointer shadow-2xs"
            title="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile Action Controls & Menu Button */}
        <div className="flex md:hidden items-center space-x-1.5">
          {/* Quick Light/Dark toggle on mobile top bar */}
          <button
            onClick={onToggleDarkMode}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
          </button>

          {/* Quick Add Button on Mobile Header */}
          <button
            onClick={onOpenAddModal}
            className="min-h-[44px] min-w-[44px] px-3 py-2 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center"
            title="Add Lead"
            aria-label="Add Lead"
          >
            <Plus className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
            aria-label="Toggle Mobile Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-down Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center space-x-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <Database className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>Active Dataset:</span>
            </div>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-md">
              {totalLeads} {totalLeads === 1 ? 'Lead' : 'Leads'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                onToggleDarkMode();
                setMobileMenuOpen(false);
              }}
              className="min-h-[44px] flex items-center justify-center space-x-2 px-3 py-2.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
              <span>{darkMode ? 'Light Theme' : 'Dark Theme'}</span>
            </button>

            <button
              onClick={() => {
                onOpenExportModal();
                setMobileMenuOpen(false);
              }}
              className="min-h-[44px] flex items-center justify-center space-x-2 px-3 py-2.5 rounded-lg text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-sm"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV/XLSX</span>
            </button>
          </div>

          <button
            onClick={() => {
              onSignOut();
              setMobileMenuOpen(false);
            }}
            className="w-full min-h-[44px] flex items-center justify-center space-x-2 px-3 py-2.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </header>
  );
};



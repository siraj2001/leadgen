import React from 'react';
import { Search, Filter, ArrowUpDown, LayoutGrid, List, Globe, Check, SlidersHorizontal } from 'lucide-react';
import { FilterOptions, PriorityLevel } from '../types';

interface FilterControlsProps {
  filters: FilterOptions;
  onChangeFilters: (updated: Partial<FilterOptions>) => void;
  viewMode: 'table' | 'cards';
  onChangeViewMode: (mode: 'table' | 'cards') => void;
  availableServices: string[];
}

export const FilterControls: React.FC<FilterControlsProps> = ({
  filters,
  onChangeFilters,
  viewMode,
  onChangeViewMode,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3 transition-colors">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1 min-w-full lg:min-w-[240px]">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => onChangeFilters({ searchQuery: e.target.value })}
            placeholder="Search leads by name, category, or city..."
            className="w-full min-h-[44px] pl-9 pr-4 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
          />
        </div>

        {/* Priority Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none w-full lg:w-auto">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1 hidden sm:inline shrink-0">
            Priority:
          </span>
          {(['ALL', 'High Demand', 'Medium Demand', 'Low Demand'] as const).map((p) => {
            const isSelected = filters.priorityFilter === p;
            let badgeStyle = 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50';

            if (isSelected) {
              if (p === 'High Demand') badgeStyle = 'bg-emerald-600 text-white border-emerald-600';
              else if (p === 'Medium Demand') badgeStyle = 'bg-amber-500 text-white border-amber-500';
              else if (p === 'Low Demand') badgeStyle = 'bg-slate-700 text-white border-slate-700';
              else badgeStyle = 'bg-blue-600 text-white border-blue-600';
            }

            return (
              <button
                key={p}
                onClick={() => onChangeFilters({ priorityFilter: p })}
                className={`text-xs min-h-[38px] sm:min-h-[42px] px-3.5 py-1.5 rounded-full border font-medium transition cursor-pointer whitespace-nowrap flex items-center justify-center ${badgeStyle}`}
              >
                {p === 'ALL' ? 'All Demand' : p}
              </button>
            );
          })}
        </div>

        {/* View Switcher & Sorting */}
        <div className="flex items-center justify-between sm:justify-start space-x-2 w-full lg:w-auto">
          {/* Sort By Dropdown */}
          <div className="relative flex-1 sm:flex-initial">
            <select
              value={filters.sortBy}
              onChange={(e) => onChangeFilters({ sortBy: e.target.value as any })}
              className="w-full sm:w-auto min-h-[42px] pl-8 pr-7 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer appearance-none"
            >
              <option value="score_desc">Score: High to Low</option>
              <option value="score_asc">Score: Low to High</option>
              <option value="reviews_desc">Most Reviews</option>
              <option value="rating_desc">Highest Rating</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
            <ArrowUpDown className="absolute left-2.5 top-3.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => onChangeViewMode('table')}
              className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded text-xs font-medium transition cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Table View"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => onChangeViewMode('cards')}
              className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded text-xs font-medium transition cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Secondary Quick Toggles */}
      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        {/* Missing Website Only Toggle */}
        <button
          onClick={() => onChangeFilters({ missingWebsiteOnly: !filters.missingWebsiteOnly })}
          className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border font-medium transition cursor-pointer ${
            filters.missingWebsiteOnly
              ? 'bg-blue-50 dark:bg-blue-950/80 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300'
              : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
          }`}
        >
          <Globe className="h-3.5 w-3.5 text-blue-600" />
          <span>Website Missing (+30 pts)</span>
          {filters.missingWebsiteOnly && <Check className="h-3.5 w-3.5 ml-1 text-blue-600" />}
        </button>

        {/* Min Score Slider Filter */}
        <div className="flex items-center space-x-2 bg-white dark:bg-slate-800/50 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">
          <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Score:</span>
          <input
            type="range"
            min="0"
            max="90"
            step="10"
            value={filters.minScore}
            onChange={(e) => onChangeFilters({ minScore: Number(e.target.value) })}
            className="w-20 accent-blue-600 cursor-pointer"
          />
          <span className="font-semibold text-slate-900 dark:text-white">{filters.minScore}+</span>
        </div>

        {/* Reset Filters button */}
        {(filters.searchQuery || filters.priorityFilter !== 'ALL' || filters.missingWebsiteOnly || filters.minScore > 0) && (
          <button
            onClick={() =>
              onChangeFilters({
                searchQuery: '',
                priorityFilter: 'ALL',
                missingWebsiteOnly: false,
                minScore: 0,
              })
            }
            className="text-blue-600 dark:text-blue-400 font-medium hover:underline ml-auto cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
};

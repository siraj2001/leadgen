import React, { useState } from 'react';
import { Search, MapPin, Building2, Sparkles, Loader2, Globe, CheckCircle2 } from 'lucide-react';
import { LeadSearchParams } from '../types';
import { PRESET_SEARCH_EXAMPLES } from '../data/sampleLeads';

interface LeadSearchFormProps {
  onSearch: (params: LeadSearchParams) => void;
  isLoading: boolean;
}

const CATEGORY_SUGGESTIONS = [
  'Restaurant',
  'Dental Clinic',
  'Real Estate',
  'Gym & Fitness',
  'Spa & Salon',
  'Law Firm',
  'Auto Repair',
  'Hotel & Resort',
  'Accounting Firm',
  'Interior Design',
  'Private School',
  'Retail Store'
];

export const LeadSearchForm: React.FC<LeadSearchFormProps> = ({ onSearch, isLoading }) => {
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('');
  const [loadingStep, setLoadingStep] = useState(0);

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setLoadingStep(1);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < 3 ? prev + 1 : prev));
      }, 2000);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category.trim() || !city.trim()) return;

    if (isLoading) return;

    onSearch({
      category: category.trim(),
      city: city.trim(),
      state: state.trim(),
      country: country.trim() || 'Global',
    });
  };

  const handleApplyPreset = (preset: typeof PRESET_SEARCH_EXAMPLES[0]) => {
    setCategory(preset.category);
    setCity(preset.city);
    setState(preset.state);
    setCountry(preset.country);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            <Search className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
              Discover Target Businesses
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter category and location to audit and extract high-intent commercial leads
            </p>
          </div>
        </div>
        <div className="hidden lg:flex items-center space-x-1.5 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 font-medium">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Live Gemini Audit</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Business Category */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Business Category <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                list="category-suggestions"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Restaurant, Clinic"
                className="w-full min-h-[44px] pl-9 pr-3 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-800 transition"
              />
              <datalist id="category-suggestions">
                {CATEGORY_SUGGESTIONS.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">You can type any custom category, or choose from the list.</p>
          </div>

          {/* City */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              City <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Chennai, Dubai, Austin"
                className="w-full min-h-[44px] pl-9 pr-3 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-800 transition"
              />
            </div>
          </div>

          {/* State / Region */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              State / Region <span className="text-slate-400 text-[10px]">(Optional)</span>
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="e.g. Tamil Nadu, Texas"
                className="w-full min-h-[44px] pl-9 pr-3 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-800 transition"
              />
            </div>
          </div>

          {/* Country */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Country <span className="text-slate-400 text-[10px]">(Optional)</span>
            </label>
            <div className="relative">
              <Globe className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. India, UAE, USA"
                className="w-full min-h-[44px] pl-9 pr-3 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-800 transition"
              />
            </div>
          </div>
        </div>

        {/* Submit & Loading Step Info */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          {/* Quick Presets */}
          <div className="w-full sm:w-auto flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Quick Searches:
            </span>
            {PRESET_SEARCH_EXAMPLES.slice(0, 4).map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="text-xs min-h-[38px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 whitespace-nowrap transition cursor-pointer flex items-center"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || !category.trim() || !city.trim()}
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-lg font-medium text-xs text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2 cursor-pointer min-w-[170px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>
                  {loadingStep === 1 && 'Scanning listings...'}
                  {loadingStep === 2 && 'Auditing tech stack...'}
                  {loadingStep === 3 && 'Calculating scores...'}
                  {loadingStep === 0 && 'Searching Leads...'}
                </span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>New Search</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

import React, { useState } from 'react';
import { BusinessLead } from '../types';
import { X, Plus, Sparkles, Building2, Globe, Phone, MapPin, Mail, Calculator } from 'lucide-react';

interface AddCustomLeadModalProps {
  onAddLead: (lead: BusinessLead) => void;
  onClose: () => void;
}

export const AddCustomLeadModal: React.FC<AddCustomLeadModalProps> = ({ onAddLead, onClose }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Restaurant');
  const [city, setCity] = useState('');
  const [website, setWebsite] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [googleRating, setGoogleRating] = useState('4.0');
  const [reviewCount, setReviewCount] = useState('15');

  // Audit factors
  const [missingWebsite, setMissingWebsite] = useState(false);
  const [oldWebsite, setOldWebsite] = useState(false);
  const [notMobileResponsive, setNotMobileResponsive] = useState(false);
  const [noSSL, setNoSSL] = useState(false);
  const [noWhatsApp, setNoWhatsApp] = useState(true);
  const [poorSEO, setPoorSEO] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) return;

    const hasWeb = !missingWebsite && website.trim().length > 0;

    // Calculate score
    let score = 0;
    if (missingWebsite) score += 30;
    if (oldWebsite) score += 20;
    if (notMobileResponsive) score += 15;
    if (noSSL) score += 10;
    if (noWhatsApp) score += 10;
    if (poorSEO) score += 10;
    if (Number(reviewCount) < 35) score += 5;

    const finalScore = Math.min(100, Math.max(15, score || 50));
    let priority: 'High Demand' | 'Medium Demand' | 'Low Demand' | 'Very Low' = 'Medium Demand';
    if (finalScore >= 80) priority = 'High Demand';
    else if (finalScore >= 60) priority = 'Medium Demand';
    else if (finalScore >= 40) priority = 'Low Demand';
    else priority = 'Very Low';

    const newLead: BusinessLead = {
      id: `manual-lead-${Date.now()}`,
      name: name.trim(),
      category: category.trim(),
      city: city.trim(),
      country: 'Custom Entry',
      website: hasWeb ? website.trim() : '',
      hasWebsite: hasWeb,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      address: address.trim() || `${city.trim()} City Center`,
      googleRating: Number(googleRating) || 4.0,
      reviewCount: Number(reviewCount) || 12,
      industry: category.trim(),
      googleMapsUrl: `https://maps.google.com/?q=${encodeURIComponent(name.trim() + ' ' + city.trim())}`,
      leadScore: finalScore,
      priority,
      scoreBreakdown: {
        missingWebsite,
        oldWebsite,
        notMobileResponsive,
        noSSL,
        noWhatsApp,
        poorSEO,
        fewReviews: Number(reviewCount) < 35,
      },
      scoreReasons: [
        missingWebsite ? 'No domain / active website found' : 'Website detected',
        noSSL ? 'Lacks modern HTTPS encryption' : 'SSL certificate present',
        noWhatsApp ? 'Missing WhatsApp direct booking channel' : 'WhatsApp enabled',
        poorSEO ? 'Low search engine ranking' : 'SEO optimized',
      ],
      recommendedServices: [
        missingWebsite ? 'Website Development' : 'Website Redesign',
        noWhatsApp ? 'WhatsApp Integration' : 'AI Chatbot',
        poorSEO ? 'SEO & Google Maps Marketing' : 'Google Analytics',
      ],
      savedAt: new Date().toISOString(),
    };

    onAddLead(newLead);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-5 sm:p-6 shadow-2xl transition-colors space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 shrink-0">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Custom Business Lead</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Manually audit and score a client prospect</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 transition"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Business Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Grand Apex Cafe"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Restaurant, Clinic, etc."
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                City <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Chennai, Dubai, etc."
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555-0192"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@biz.com"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Website URL</label>
            <input
              type="text"
              value={website}
              onChange={(e) => {
                setWebsite(e.target.value);
                if (e.target.value.trim().length > 0) setMissingWebsite(false);
              }}
              placeholder="https://example.com"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Scoring Factors Checklist */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center">
              <Calculator className="h-3.5 w-3.5 mr-1 text-indigo-500" />
              Scoring Vulnerabilities (Check all that apply):
            </span>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={missingWebsite}
                  onChange={(e) => {
                    setMissingWebsite(e.target.checked);
                    if (e.target.checked) setWebsite('');
                  }}
                  className="accent-indigo-600 rounded"
                />
                <span>Missing Website (+30)</span>
              </label>

              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={oldWebsite}
                  onChange={(e) => setOldWebsite(e.target.checked)}
                  className="accent-indigo-600 rounded"
                />
                <span>Old Website (+20)</span>
              </label>

              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notMobileResponsive}
                  onChange={(e) => setNotMobileResponsive(e.target.checked)}
                  className="accent-indigo-600 rounded"
                />
                <span>Not Mobile Friendly (+15)</span>
              </label>

              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noSSL}
                  onChange={(e) => setNoSSL(e.target.checked)}
                  className="accent-indigo-600 rounded"
                />
                <span>No SSL Security (+10)</span>
              </label>

              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noWhatsApp}
                  onChange={(e) => setNoWhatsApp(e.target.checked)}
                  className="accent-indigo-600 rounded"
                />
                <span>No WhatsApp (+10)</span>
              </label>

              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={poorSEO}
                  onChange={(e) => setPoorSEO(e.target.checked)}
                  className="accent-indigo-600 rounded"
                />
                <span>Poor SEO (+10)</span>
              </label>
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center justify-center cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-md shadow-indigo-600/20 flex items-center justify-center cursor-pointer"
            >
              Save &amp; Score Lead
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { BusinessLead } from '../types';
import {
  X,
  Star,
  MapPin,
  Globe,
  Phone,
  Mail,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Award,
  Sparkles,
  Copy,
  Check,
  Send,
  Loader2,
  FileText
} from 'lucide-react';

interface LeadDetailModalProps {
  lead: BusinessLead | null;
  onClose: () => void;
  onSavePitch?: (leadId: string, pitch: string) => void;
}

export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({ lead, onClose, onSavePitch }) => {
  const [pitchChannel, setPitchChannel] = useState<'email' | 'whatsapp' | 'cold_call'>('email');
  const [pitch, setPitch] = useState<string>('');
  const [isGeneratingPitch, setIsGeneratingPitch] = useState<boolean>(false);
  const [copiedPitch, setCopiedPitch] = useState<boolean>(false);
  const [copiedContact, setCopiedContact] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (lead) {
      setPitch(lead.saved_pitch || '');
    }
  }, [lead]);

  if (!lead) return null;

  const handleGeneratePitch = async () => {
    setIsGeneratingPitch(true);
    setPitch('');
    try {
      const res = await fetch('/api/generate-pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead, channel: pitchChannel }),
      });
      const data = await res.json();
      if (res.ok && data.pitch) {
        setPitch(data.pitch);
      } else {
        setPitch(data.error || 'Failed to generate pitch. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setPitch('Failed to generate pitch. Please try again.');
    } finally {
      setIsGeneratingPitch(false);
    }
  };

  const copyToClipboard = (text: string, type: 'pitch' | 'contact') => {
    navigator.clipboard.writeText(text);
    if (type === 'pitch') {
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    } else {
      setCopiedContact(true);
      setTimeout(() => setCopiedContact(false), 2000);
    }
  };

  const breakdown = lead.scoreBreakdown || {
    missingWebsite: !lead.hasWebsite,
    oldWebsite: false,
    notMobileResponsive: false,
    noSSL: false,
    noWhatsApp: true,
    poorSEO: true,
    fewReviews: lead.reviewCount < 35,
  };

  const isValidEmail = lead.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email);
  const isValidPhone = lead.phone && /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im.test(lead.phone);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 max-w-3xl w-full max-h-[92vh] sm:max-h-[88vh] overflow-y-auto shadow-2xl transition-colors my-2 sm:my-8">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 sm:p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 shrink-0">
              <Award className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Lead Audit Profile
              </span>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white line-clamp-1">
                {lead.name}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Top Score Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 border border-indigo-900/40 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start space-x-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  AI Lead Score
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                  {lead.priority}
                </span>
              </div>
              <h3 className="text-3xl font-extrabold tracking-tight flex items-baseline justify-center md:justify-start space-x-2">
                <span>{lead.leadScore}</span>
                <span className="text-sm font-medium text-slate-400">/ 100</span>
              </h3>
              <p className="text-xs text-slate-300 max-w-md">
                Higher score indicates greater commercial need for digital transformation, website development, or AI automation services.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/10 min-w-[160px]">
              <div className="text-xs text-indigo-200 font-semibold mb-1">Demand Tier</div>
              <div className="text-base font-extrabold text-white flex items-center justify-center space-x-1">
                {lead.leadScore >= 80 && <Flame className="h-5 w-5 text-emerald-400 fill-emerald-400" />}
                <span>{lead.priority}</span>
              </div>
              <div className="text-[10px] text-slate-300 mt-1">
                {lead.leadScore >= 80 ? '🟢 High Priority Outreach' : lead.leadScore >= 60 ? '🟡 Warm Client Prospect' : '🔴 Low Urgency'}
              </div>
            </div>
          </div>

          {/* Business & Contact Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Contact Details Card */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Contact Information
                </h4>
                <button
                  onClick={() =>
                    copyToClipboard(
                      `Name: ${lead.name}\nPhone: ${lead.phone || 'N/A'}\nEmail: ${lead.email || 'N/A'}\nAddress: ${lead.address}`,
                      'contact'
                    )
                  }
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center font-medium cursor-pointer"
                >
                  {copiedContact ? <Check className="h-3.5 w-3.5 mr-1" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                  {copiedContact ? 'Copied' : 'Copy All'}
                </button>
              </div>

              <div className="space-y-2 text-xs">
                {lead.owner && (
                  <div className="flex items-center text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-slate-500 min-w-[80px]">Owner:</span>
                    <span className="font-bold">{lead.owner}</span>
                  </div>
                )}
                <div className="flex items-center text-slate-700 dark:text-slate-300">
                  <Phone className="h-3.5 w-3.5 text-slate-400 mr-2 shrink-0" />
                  <span className="font-semibold text-slate-500 min-w-[70px]">Phone:</span>
                  <div className="flex items-center space-x-2">
                    <a href={`tel:${lead.phone}`} className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                      {lead.phone || 'Not Available'}
                    </a>
                    {lead.phone && (
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${isValidPhone ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {isValidPhone ? 'VALID' : 'UNVERIFIED'}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center text-slate-700 dark:text-slate-300">
                  <Mail className="h-3.5 w-3.5 text-slate-400 mr-2 shrink-0" />
                  <span className="font-semibold text-slate-500 min-w-[70px]">Email:</span>
                  <div className="flex items-center space-x-2">
                    <a href={`mailto:${lead.email}`} className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline truncate max-w-[150px]">
                      {lead.email || 'Not Available'}
                    </a>
                    {lead.email && (
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${isValidEmail ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {isValidEmail ? 'VALID' : 'UNVERIFIED'}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-start text-slate-700 dark:text-slate-300">
                  <Globe className="h-3.5 w-3.5 text-slate-400 mr-2 shrink-0 mt-0.5" />
                  <span className="font-semibold text-slate-500 min-w-[70px]">Website:</span>
                  {lead.hasWebsite && lead.website ? (
                    <a
                      href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline truncate"
                    >
                      {lead.website}
                    </a>
                  ) : (
                    <span className="text-rose-500 font-bold bg-rose-50 dark:bg-rose-950/60 px-1.5 py-0.5 rounded">
                      No Website Found
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Location & Google Business Details */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Google Business Profile
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex items-start text-slate-700 dark:text-slate-300">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 mr-2 shrink-0 mt-0.5" />
                  <span className="font-semibold text-slate-500 min-w-[70px]">Address:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{lead.address}</span>
                </div>

                <div className="flex items-center text-slate-700 dark:text-slate-300">
                  <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400 mr-2 shrink-0" />
                  <span className="font-semibold text-slate-500 min-w-[70px]">Rating:</span>
                  <span className="font-bold">{lead.googleRating} / 5.0</span>
                  <span className="text-slate-400 ml-1">({lead.reviewCount} total reviews)</span>
                </div>

                <div className="pt-2">
                  <a
                    href={lead.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition"
                  >
                    View on Google Maps
                    <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* AI Scoring Factor Checklist */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Scoring Factors Checklist (Score: {lead.leadScore}/100)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className={`flex items-center justify-between p-2.5 rounded-xl border ${breakdown.missingWebsite ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 font-bold' : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-500'}`}>
                <span>Website Missing</span>
                <span className="font-extrabold">{breakdown.missingWebsite ? '+30 pts' : '0 pts'}</span>
              </div>

              <div className={`flex items-center justify-between p-2.5 rounded-xl border ${breakdown.oldWebsite ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 font-bold' : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-500'}`}>
                <span>Old / Legacy Website</span>
                <span className="font-extrabold">{breakdown.oldWebsite ? '+20 pts' : '0 pts'}</span>
              </div>

              <div className={`flex items-center justify-between p-2.5 rounded-xl border ${breakdown.notMobileResponsive ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 font-bold' : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-500'}`}>
                <span>Not Mobile Responsive</span>
                <span className="font-extrabold">{breakdown.notMobileResponsive ? '+15 pts' : '0 pts'}</span>
              </div>

              <div className={`flex items-center justify-between p-2.5 rounded-xl border ${breakdown.noSSL ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900 text-indigo-800 dark:text-indigo-300 font-bold' : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-500'}`}>
                <span>No SSL Security</span>
                <span className="font-extrabold">{breakdown.noSSL ? '+10 pts' : '0 pts'}</span>
              </div>

              <div className={`flex items-center justify-between p-2.5 rounded-xl border ${breakdown.noWhatsApp ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900 text-indigo-800 dark:text-indigo-300 font-bold' : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-500'}`}>
                <span>No WhatsApp Integration</span>
                <span className="font-extrabold">{breakdown.noWhatsApp ? '+10 pts' : '0 pts'}</span>
              </div>

              <div className={`flex items-center justify-between p-2.5 rounded-xl border ${breakdown.poorSEO ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900 text-indigo-800 dark:text-indigo-300 font-bold' : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-500'}`}>
                <span>Poor SEO / Low Visibility</span>
                <span className="font-extrabold">{breakdown.poorSEO ? '+10 pts' : '0 pts'}</span>
              </div>

              <div className={`flex items-center justify-between p-2.5 rounded-xl border ${breakdown.fewReviews ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900 text-indigo-800 dark:text-indigo-300 font-bold' : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-500'}`}>
                <span>Few Reviews (&lt;35)</span>
                <span className="font-extrabold">{breakdown.fewReviews ? '+5 pts' : '0 pts'}</span>
              </div>
            </div>
          </div>

          {/* Reasons for Score */}
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500 mr-1.5" />
              Audit Findings &amp; Key Reasons
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 pl-1">
              {lead.scoreReasons?.map((reason, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-indigo-500 font-bold">•</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Recommended Services Checklist */}
          <div className="bg-indigo-50/50 dark:bg-indigo-950/30 rounded-xl p-4 border border-indigo-200/60 dark:border-indigo-900/40 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center">
              <CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400 mr-1.5" />
              Recommended Pitch Services
            </h4>
            <div className="flex flex-wrap gap-2">
              {lead.recommendedServices?.map((srv) => (
                <div
                  key={srv}
                  className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 text-indigo-900 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800 shadow-sm max-w-full"
                >
                  <Check className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 mr-1.5 shrink-0" />
                  <span className="whitespace-nowrap truncate">{srv}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Outreach Pitch Generator */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4 border border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-indigo-400" />
                <h4 className="text-sm font-bold text-white">
                  AI Cold Outreach Generator
                </h4>
              </div>

              {/* Channel Switcher */}
              <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs">
                {(['email', 'whatsapp', 'cold_call'] as const).map((ch) => (
                  <button
                    key={ch}
                    onClick={() => setPitchChannel(ch)}
                    className={`px-3 py-1 rounded-lg font-semibold capitalize transition cursor-pointer ${
                      pitchChannel === ch ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {ch.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-slate-300">
              Generate a high-converting, tailored message focusing on fixing {lead.name}'s specific digital vulnerabilities.
            </p>

            <button
              onClick={handleGeneratePitch}
              disabled={isGeneratingPitch}
              className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition flex items-center justify-center space-x-2 cursor-pointer shadow-md shadow-indigo-600/30"
            >
              {isGeneratingPitch ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Writing tailored outreach pitch...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Generate {pitchChannel.toUpperCase().replace('_', ' ')} Pitch</span>
                </>
              )}
            </button>

            {pitch && (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-2 relative">
                <div className="flex items-center justify-between text-slate-400 text-[11px] pb-1 border-b border-slate-800">
                  <span className="font-bold uppercase text-indigo-400">Generated Pitch:</span>
                  <div className="flex items-center space-x-2">
                    {onSavePitch && (
                      <button
                        onClick={async () => {
                          setIsSaving(true);
                          await onSavePitch(lead.id, pitch);
                          setIsSaving(false);
                        }}
                        disabled={isSaving}
                        className="text-emerald-500 hover:text-emerald-400 flex items-center font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {isSaving ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Check className="h-3.5 w-3.5 mr-1" />}
                        Save Pitch
                      </button>
                    )}
                    <button
                      onClick={() => copyToClipboard(pitch, 'pitch')}
                      className="text-indigo-400 hover:text-indigo-300 flex items-center font-semibold cursor-pointer"
                    >
                      {copiedPitch ? <Check className="h-3.5 w-3.5 mr-1" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                      {copiedPitch ? 'Copied Pitch!' : 'Copy Text'}
                    </button>
                  </div>
                </div>
                <textarea 
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg font-mono text-slate-200 leading-relaxed text-[11px] min-h-[12rem] p-3 focus:outline-none focus:border-indigo-500 transition resize-y"
                  placeholder="Your generated pitch will appear here..."
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

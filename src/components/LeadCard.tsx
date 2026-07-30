import React from 'react';
import { BusinessLead } from '../types';
import { Star, MapPin, ExternalLink, Globe, Phone, Mail, ChevronRight, Flame, AlertCircle, CheckCircle, Check, ArrowUpRight } from 'lucide-react';

interface LeadCardProps {
  lead: BusinessLead;
  onSelectLead: (lead: BusinessLead) => void;
  onUpdateStatus?: (leadId: string, status: 'new' | 'shortlisted' | 'followup') => void;
}

export const LeadCard: React.FC<LeadCardProps> = ({ lead, onSelectLead, onUpdateStatus }) => {
  const getDemandColor = (score: number) => {
    if (score >= 80) return {
      badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      border: 'border-l-4 border-l-emerald-500',
      text: 'text-emerald-700 dark:text-emerald-400',
      tag: 'High Demand'
    };
    if (score >= 60) return {
      badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      border: 'border-l-4 border-l-amber-500',
      text: 'text-amber-700 dark:text-amber-400',
      tag: 'Medium Demand'
    };
    return {
      badge: 'bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
      border: 'border-l-4 border-l-slate-400',
      text: 'text-slate-600 dark:text-slate-400',
      tag: 'Low Demand'
    };
  };

  const style = getDemandColor(lead.leadScore);

  return (
    <div
      onClick={() => onSelectLead(lead)}
      className={`bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow transition-all duration-200 flex flex-col justify-between cursor-pointer group ${style.border}`}
    >
      <div>
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <span className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 dark:text-slate-500">
              {lead.category || lead.industry}
            </span>
            <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition line-clamp-1">
              {lead.name}
            </h3>
            <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <MapPin className="h-3.5 w-3.5 mr-1 text-slate-400" />
              <span>{lead.city}{lead.state ? `, ${lead.state}` : ''}</span>
            </div>
          </div>

          {/* Score Badge */}
          <div className="text-right shrink-0">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${style.badge}`}>
              {lead.leadScore}/100
            </span>
            <div className={`text-[10px] font-semibold mt-1 ${style.text}`}>
              {style.tag}
            </div>
          </div>
        </div>

        {/* Rating & Website Status */}
        <div className="flex items-center justify-between text-xs py-2 px-3 bg-slate-50 dark:bg-slate-800/60 rounded-md mb-3 border border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-1">
            <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
            <span className="font-bold text-slate-900 dark:text-white">{lead.googleRating}</span>
            <span className="text-slate-400 text-[11px]">({lead.reviewCount} reviews)</span>
          </div>

          <div>
            {lead.hasWebsite && lead.website ? (
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center">
                <Globe className="h-3.5 w-3.5 mr-1" />
                Active Site
              </span>
            ) : (
              <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded">
                No Website
              </span>
            )}
          </div>
        </div>

        {/* Recommended Services Tags */}
        <div className="space-y-1 mb-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Recommended Services:
          </span>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {lead.recommendedServices?.slice(0, 3).map((srv) => (
              <span
                key={srv}
                className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900 whitespace-nowrap max-w-full truncate inline-block"
                title={srv}
              >
                {srv}
              </span>
            ))}
            {(lead.recommendedServices?.length || 0) > 3 && (
              <span className="text-[11px] text-slate-400 font-medium px-1 py-0.5">
                +{lead.recommendedServices.length - 3} more
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1 text-xs mt-auto">
        <div className="flex items-center space-x-1">
          {onUpdateStatus && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateStatus(lead.id, lead.status === 'shortlisted' ? 'new' : 'shortlisted');
                }}
                className={`min-h-[32px] px-2 py-1.5 rounded-md text-[10px] font-bold uppercase transition cursor-pointer flex items-center shadow-xs border ${
                  lead.status === 'shortlisted'
                    ? 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-400 dark:border-amber-800'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-slate-700'
                }`}
                title="Shortlist Lead"
              >
                <Star className={`h-3 w-3 mr-1 ${lead.status === 'shortlisted' ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
                {lead.status === 'shortlisted' ? 'Shortlisted' : 'Shortlist'}
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateStatus(lead.id, lead.status === 'followup' ? 'new' : 'followup');
                }}
                className={`min-h-[32px] px-2 py-1.5 rounded-md text-[10px] font-bold uppercase transition cursor-pointer flex items-center shadow-xs border ${
                  lead.status === 'followup'
                    ? 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-400 dark:border-blue-800'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-700'
                }`}
                title="Follow Up"
              >
                <CheckCircle className={`h-3 w-3 mr-1 ${lead.status === 'followup' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                {lead.status === 'followup' ? 'Following Up' : 'Follow Up'}
              </button>
            </>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelectLead(lead);
          }}
          className="min-h-[32px] inline-flex items-center px-3 py-1.5 rounded-md text-[11px] font-semibold text-white bg-blue-600 hover:bg-blue-700 transition cursor-pointer shrink-0 shadow-xs"
        >
          <span>Audit</span>
          <ChevronRight className="h-3 w-3 ml-0.5" />
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import { BusinessLead } from '../types';
import { Star, MapPin, ExternalLink, Globe, Phone, Mail, ChevronRight, AlertCircle, CheckCircle, Flame } from 'lucide-react';

interface LeadTableProps {
  leads: BusinessLead[];
  selectedLeadIds?: string[];
  onSelectLead: (lead: BusinessLead) => void;
  onUpdateStatus?: (leadId: string, status: 'new' | 'shortlisted' | 'followup') => void;
  onToggleSelection?: (leadId: string, checked: boolean) => void;
  onSelectAll?: (checked: boolean) => void;
}

export const LeadTable: React.FC<LeadTableProps> = ({ leads, selectedLeadIds = [], onSelectLead, onUpdateStatus, onToggleSelection, onSelectAll }) => {
  if (leads.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">No Leads Match Your Filter Criteria</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
          Try adjusting your search query, lowering the minimum score, or extracting fresh AI leads using the search bar above.
        </p>
      </div>
    );
  }

  const getPriorityBadge = (lead: BusinessLead) => {
    const score = lead.leadScore;
    if (score >= 80) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 whitespace-nowrap">
          <Flame className="h-3 w-3 mr-1 text-emerald-600 dark:text-emerald-400 fill-emerald-500" />
          High Demand ({score})
        </span>
      );
    }
    if (score >= 60) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800 whitespace-nowrap">
          <CheckCircle className="h-3 w-3 mr-1 text-amber-600 dark:text-amber-400" />
          Medium Demand ({score})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-800 whitespace-nowrap">
        <AlertCircle className="h-3 w-3 mr-1 text-rose-600 dark:text-rose-400" />
        Low Demand ({score})
      </span>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition-colors">
      <div className="overflow-x-auto max-w-full scrollbar-thin">
        <table className="w-full min-w-[720px] text-left text-xs border-collapse">
          <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800/90 backdrop-blur-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-widest text-[11px] border-b border-slate-200 dark:border-slate-800">
            <tr>
              {onSelectAll && (
                <th scope="col" className="px-5 py-3.5 w-10">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    checked={leads.length > 0 && selectedLeadIds.length === leads.length}
                    onChange={(e) => onSelectAll(e.target.checked)}
                    aria-label="Select all leads"
                  />
                </th>
              )}
              <th scope="col" className="px-5 py-3.5">Business Name</th>
              <th scope="col" className="px-5 py-3.5 hidden sm:table-cell">Category</th>
              <th scope="col" className="px-5 py-3.5 hidden md:table-cell">Location</th>
              <th scope="col" className="px-5 py-3.5 text-center">Score</th>
              <th scope="col" className="px-5 py-3.5">Priority</th>
              <th scope="col" className="px-5 py-3.5 hidden lg:table-cell">Recommended Service</th>
              <th scope="col" className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {leads.map((lead) => (
              <tr
                key={lead.id}
                onClick={() => onSelectLead(lead)}
                className="hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group"
              >
                {/* Checkbox */}
                {onToggleSelection && (
                  <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      checked={selectedLeadIds.includes(lead.id)}
                      onChange={(e) => onToggleSelection(lead.id, e.target.checked)}
                    />
                  </td>
                )}
                
                {/* Business Name */}
                <td className="px-5 py-3.5">
                  <div className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {lead.name}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {lead.website ? (
                      <a
                        href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="hover:underline hover:text-blue-600 truncate max-w-[180px] inline-block"
                      >
                        {lead.website.replace(/^https?:\/\//, '')}
                      </a>
                    ) : (
                      <span className="text-rose-500 font-medium">Missing Website</span>
                    )}
                  </div>
                </td>

                {/* Category */}
                <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400 hidden sm:table-cell">
                  {lead.industry || lead.category}
                </td>

                {/* Location */}
                <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300 hidden md:table-cell">
                  <div className="flex items-center">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 mr-1 shrink-0" />
                    <span>{lead.city}{lead.state ? `, ${lead.state}` : ''}</span>
                  </div>
                </td>

                {/* Score */}
                <td className="px-5 py-3.5 text-center text-sm font-bold text-slate-900 dark:text-white">
                  <span className={lead.leadScore >= 80 ? 'text-emerald-600 dark:text-emerald-400' : lead.leadScore >= 60 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500'}>
                    {lead.leadScore}
                  </span>
                </td>

                {/* Priority */}
                <td className="px-5 py-3.5 whitespace-nowrap">
                  {getPriorityBadge(lead)}
                </td>

                {/* Recommended Service */}
                <td className="px-5 py-3.5 whitespace-nowrap hidden lg:table-cell">
                  <span className="px-2.5 py-1 bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 rounded-md text-[11px] font-medium border border-blue-100 dark:border-blue-900 whitespace-nowrap max-w-[220px] truncate inline-block align-middle" title={lead.recommendedServices?.[0] || 'Website Redesign'}>
                    {lead.recommendedServices?.[0] || 'Website Redesign'}
                  </span>
                </td>

                {/* Action */}
                <td className="px-5 py-3.5 text-right whitespace-nowrap flex items-center justify-end space-x-1">
                  {onUpdateStatus && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateStatus(lead.id, lead.status === 'shortlisted' ? 'new' : 'shortlisted');
                        }}
                        className={`min-h-[32px] w-8 flex items-center justify-center rounded-md text-[10px] font-bold transition cursor-pointer shadow-xs border ${
                          lead.status === 'shortlisted'
                            ? 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-400 dark:border-amber-800'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-slate-700'
                        }`}
                        title="Shortlist Lead"
                      >
                        <Star className={`h-4 w-4 ${lead.status === 'shortlisted' ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
                      </button>
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateStatus(lead.id, lead.status === 'followup' ? 'new' : 'followup');
                        }}
                        className={`min-h-[32px] w-8 flex items-center justify-center rounded-md text-[10px] font-bold transition cursor-pointer shadow-xs border ${
                          lead.status === 'followup'
                            ? 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-400 dark:border-blue-800'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-700'
                        }`}
                        title="Follow Up"
                      >
                        <CheckCircle className={`h-4 w-4 ${lead.status === 'followup' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                      </button>
                    </>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectLead(lead);
                    }}
                    className="min-h-[32px] inline-flex items-center space-x-1 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition cursor-pointer shadow-xs ml-1"
                  >
                    <span>Audit</span>
                    <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

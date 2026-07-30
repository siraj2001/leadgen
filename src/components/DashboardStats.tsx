import React from 'react';
import { Users, Flame, CheckCircle, AlertCircle, Award } from 'lucide-react';
import { BusinessLead } from '../types';

interface DashboardStatsProps {
  leads: BusinessLead[];
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ leads }) => {
  const totalLeads = leads.length;

  const highDemandLeads = leads.filter((l) => l.leadScore >= 80).length;
  const mediumDemandLeads = leads.filter((l) => l.leadScore >= 60 && l.leadScore < 80).length;
  const lowDemandLeads = leads.filter((l) => l.leadScore < 60).length;

  const avgScore = totalLeads > 0
    ? (leads.reduce((acc, curr) => acc + curr.leadScore, 0) / totalLeads).toFixed(1)
    : '0.0';

  const missingWebsiteCount = leads.filter((l) => !l.hasWebsite || l.scoreBreakdown?.missingWebsite).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {/* Total Leads */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Leads</p>
          <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            <Users className="h-4 w-4" />
          </div>
        </div>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalLeads}</p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          {missingWebsiteCount} missing web domains
        </p>
      </div>

      {/* High Demand Leads (80 - 100) */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 border-l-4 border-l-emerald-500 shadow-sm transition-colors">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">High Demand</p>
          <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <Flame className="h-4 w-4" />
          </div>
        </div>
        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{highDemandLeads}</p>
        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
          {totalLeads > 0 ? Math.round((highDemandLeads / totalLeads) * 100) : 0}% of total dataset
        </p>
      </div>

      {/* Medium Demand Leads (60 - 79) */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 border-l-4 border-l-amber-500 shadow-sm transition-colors">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Medium Demand</p>
          <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
            <CheckCircle className="h-4 w-4" />
          </div>
        </div>
        <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{mediumDemandLeads}</p>
        <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-medium">
          {totalLeads > 0 ? Math.round((mediumDemandLeads / totalLeads) * 100) : 0}% of total dataset
        </p>
      </div>

      {/* Low Demand Leads (< 60) */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 border-l-4 border-l-slate-400 dark:border-l-slate-600 shadow-sm transition-colors">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Low Demand</p>
          <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
            <AlertCircle className="h-4 w-4" />
          </div>
        </div>
        <p className="text-2xl font-bold text-slate-700 dark:text-slate-300">{lowDemandLeads}</p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          {totalLeads > 0 ? Math.round((lowDemandLeads / totalLeads) * 100) : 0}% of total dataset
        </p>
      </div>

      {/* Average Lead Score */}
      <div className="col-span-2 sm:col-span-2 lg:col-span-1 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Avg Lead Score</p>
          <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            <Award className="h-4 w-4" />
          </div>
        </div>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{avgScore}</p>
        <p className="text-[11px] text-blue-600 dark:text-blue-400 mt-1 font-medium">
          Out of 100 possible points
        </p>
      </div>
    </div>
  );
};


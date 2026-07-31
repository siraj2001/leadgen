import React, { useState, useEffect, useMemo } from 'react';
import { BusinessLead, FilterOptions, LeadSearchParams } from './types';
import { Header } from './components/Header';
import { LeadSearchForm } from './components/LeadSearchForm';
import { DashboardStats } from './components/DashboardStats';
import { FilterControls } from './components/FilterControls';
import { LeadTable } from './components/LeadTable';
import { LeadCard } from './components/LeadCard';
import { LeadDetailModal } from './components/LeadDetailModal';
import { ExportModal } from './components/ExportModal';
import { AddCustomLeadModal } from './components/AddCustomLeadModal';
import { Login } from './components/Login';
import { AlertCircle, RefreshCw, Sparkles, Database, LogOut, Star, CheckCircle, List } from 'lucide-react';
import { supabase } from './lib/supabase';
import { Session } from '@supabase/supabase-js';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  // Dark mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Apply dark class to <html>
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Auth Effect
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsAuthChecking(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Leads dataset state
  const [leads, setLeads] = useState<BusinessLead[]>([]);
  const [leadsLoaded, setLeadsLoaded] = useState(false);

  // Load leads from Supabase when session exists, otherwise fallback to local storage
  useEffect(() => {
    const loadLeads = async () => {
      if (session) {
        try {
          const { data, error } = await supabase
            .from('leads')
            .select('*')
            .order('savedAt', { ascending: false });
            
          if (error) throw error;
          
          if (data) {
            setLeads(data as BusinessLead[]);
          }
        } catch (err) {
          console.error('Error fetching leads from Supabase:', err);
        }
      } else {
        const savedLeads = localStorage.getItem('ai_leads');
        if (savedLeads) {
          try {
            setLeads(JSON.parse(savedLeads));
          } catch (e) {
            console.error('Failed to parse leads from local storage', e);
          }
        }
      }
      setLeadsLoaded(true);
    };

    if (!isAuthChecking) {
      loadLeads();
    }
  }, [session, isAuthChecking]);
  
  // Persist leads to localStorage for unauthenticated users as a fallback
  useEffect(() => {
    if (!session && leadsLoaded) {
      localStorage.setItem('ai_leads', JSON.stringify(leads));
    }
  }, [leads, session, leadsLoaded]);

  // Filters state
  const [activeTab, setActiveTab] = useState<'new' | 'all' | 'shortlisted' | 'followup'>('new');
  const [recentSearchIds, setRecentSearchIds] = useState<string[]>([]);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [filters, setFilters] = useState<FilterOptions>({
    searchQuery: '',
    priorityFilter: 'ALL',
    serviceFilter: '',
    missingWebsiteOnly: false,
    minScore: 0,
    sortBy: 'score_desc',
  });

  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Sync state
  const [unsyncedLeads, setUnsyncedLeads] = useState<BusinessLead[]>([]);

  useEffect(() => {
    // Check if there are local leads that are not in the DB
    if (session && leadsLoaded) {
      const localStr = localStorage.getItem('ai_leads');
      if (localStr) {
        try {
          const local = JSON.parse(localStr) as BusinessLead[];
          const dbIds = new Set(leads.map(l => l.id));
          const missing = local.filter(l => !dbIds.has(l.id));
          if (missing.length > 0) {
            setUnsyncedLeads(missing);
          }
        } catch(e) {}
      }
    }
  }, [session, leads, leadsLoaded]);

  const handleSyncLocalLeads = async () => {
    if (!session || unsyncedLeads.length === 0) return;
    try {
      // Old leads in local storage have a non-standard ID (e.g., 'lead-1234...'). 
      // Supabase requires standard UUIDs, so we must regenerate them.
      const syncedLeads = unsyncedLeads.map(l => ({
        ...l,
        id: crypto.randomUUID(), 
        user_id: session.user.id 
      }));
      
      const { error } = await supabase.from('leads').upsert(syncedLeads);
      if (error) throw error;
      
      setLeads(prev => [...syncedLeads, ...prev]);
      setUnsyncedLeads([]);
      localStorage.removeItem('ai_leads'); // clear local storage since we migrated
      alert('Successfully synced local leads to the database!');
    } catch (error) {
      console.error('Failed to sync', error);
      alert('Failed to sync leads to the database.');
    }
  };

  // Modals state
  const [selectedLead, setSelectedLead] = useState<BusinessLead | null>(null);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // Handle Search Leads API call
  const handleSearchLeads = async (params: LeadSearchParams) => {
    setIsLoading(true);
    setSearchError(null);

    try {
      const response = await fetch('/api/search-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await response.json();

      if (data.success && Array.isArray(data.leads)) {
        // Find newly discovered leads with smart deduplication
        const newValidLeads: BusinessLead[] = [];
        const currentSearchIds: string[] = [];

        for (const lead of data.leads) {
          const checkDuplicate = (existing: BusinessLead) => {
             const cleanString = (str?: string) => (str || '').trim().toLowerCase().replace(/\s+/g, ' ');
             
             const matchWebsite = existing.website && lead.website && cleanString(existing.website) === cleanString(lead.website);
             const matchPhone = existing.phone && lead.phone && cleanString(existing.phone) === cleanString(lead.phone);
             
             const existingLocation = cleanString(`${existing.city} ${existing.state || ''}`);
             const newLocation = cleanString(`${lead.city} ${lead.state || ''}`);
             const sameLocation = existingLocation.includes(cleanString(lead.city)) || newLocation.includes(cleanString(existing.city));
             
             const matchNameCity = cleanString(existing.name) === cleanString(lead.name) && sameLocation;
             
             return matchWebsite || matchPhone || matchNameCity;
          };

          // Check for duplicate in existing leads OR leads we just added in this batch
          const isDuplicate = leads.find(checkDuplicate) || newValidLeads.find(checkDuplicate);

          if (isDuplicate) {
             if (!currentSearchIds.includes(isDuplicate.id)) {
               currentSearchIds.push(isDuplicate.id);
             }
          } else {
             newValidLeads.push(lead);
             currentSearchIds.push(lead.id);
          }
        }

        setRecentSearchIds(currentSearchIds);
        setActiveTab('new');
        
        if (newValidLeads.length > 0) {
          // If authenticated, save to database
          if (session) {
            const leadsToInsert = newValidLeads.map(l => ({ ...l, user_id: session.user.id }));
            const { error } = await supabase.from('leads').upsert(leadsToInsert);
            if (error) console.error("Error saving leads to Supabase:", error);
          }
          
          // Update local state
          setLeads((prev) => [...newValidLeads, ...prev]);
        }
      } else {
        setSearchError(data.error || 'Unable to fetch leads for this location.');
      }
    } catch (err: any) {
      console.error(err);
      setSearchError('Network error while connecting to AI Lead Finder engine.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCustomLead = async (newLead: BusinessLead) => {
    try {
      if (session) {
        const { error } = await supabase.from('leads').insert({ ...newLead, user_id: session.user.id });
        if (error) throw error;
      }
      setLeads((prev) => [newLead, ...prev]);
    } catch (err) {
      console.error('Error adding custom lead:', err);
      alert('Failed to save lead to database.');
    }
  };

  const handleUpdateStatus = async (leadId: string, status: 'new' | 'shortlisted' | 'followup') => {
    try {
      if (session) {
        const { error } = await supabase.from('leads').update({ status }).eq('id', leadId);
        if (error) throw error;
      }
      setLeads((prev) => 
        prev.map((l) => (l.id === leadId ? { ...l, status } : l))
      );
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleSavePitch = async (leadId: string, pitch: string) => {
    try {
      if (session) {
        const { error } = await supabase.from('leads').update({ saved_pitch: pitch }).eq('id', leadId);
        if (error) throw error;
      }
      setLeads((prev) => 
        prev.map((l) => (l.id === leadId ? { ...l, saved_pitch: pitch } : l))
      );
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead({ ...selectedLead, saved_pitch: pitch });
      }
    } catch (err) {
      console.error('Error saving pitch:', err);
      alert('Failed to save pitch to database.');
    }
  };

  const handleToggleSelection = (leadId: string, checked: boolean) => {
    setSelectedLeadIds(prev => 
      checked ? [...prev, leadId] : prev.filter(id => id !== leadId)
    );
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectedLeadIds(checked ? filteredLeads.map(l => l.id) : []);
  };

  const handleBulkDelete = async () => {
    if (selectedLeadIds.length === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedLeadIds.length} leads?`)) {
      if (session) {
        await supabase.from('leads').delete().in('id', selectedLeadIds);
      }
      setLeads(prev => prev.filter(l => !selectedLeadIds.includes(l.id)));
      setSelectedLeadIds([]);
    }
  };

  const handleBulkStatus = async (status: 'new' | 'shortlisted' | 'followup') => {
    if (selectedLeadIds.length === 0) return;
    if (session) {
      await supabase.from('leads').update({ status }).in('id', selectedLeadIds);
    }
    setLeads(prev => prev.map(l => selectedLeadIds.includes(l.id) ? { ...l, status } : l));
    setSelectedLeadIds([]);
  };

  const handleDeleteLead = async (leadId: string) => {
    try {
      if (session) {
        const { error } = await supabase.from('leads').delete().eq('id', leadId);
        if (error) throw error;
      }
      setLeads((prev) => prev.filter((lead) => lead.id !== leadId));
    } catch (err) {
      console.error('Error deleting lead:', err);
      alert('Failed to delete lead. Please try again.');
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  // Base filtered leads (applies all filters EXCEPT the tab status filter)
  const baseFilteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (filters.searchQuery.trim()) {
        const q = filters.searchQuery.toLowerCase();
        const matchName = lead.name.toLowerCase().includes(q);
        const matchCategory = (lead.category || '').toLowerCase().includes(q);
        const matchCity = (lead.city || '').toLowerCase().includes(q);
        const matchIndustry = (lead.industry || '').toLowerCase().includes(q);
        const matchOwner = (lead.owner || '').toLowerCase().includes(q);
        if (!matchName && !matchCategory && !matchCity && !matchIndustry && !matchOwner) {
          return false;
        }
      }

      if (filters.priorityFilter !== 'ALL') {
        if (lead.priority !== filters.priorityFilter) return false;
      }

      if (filters.missingWebsiteOnly) {
        if (lead.hasWebsite || (lead.website && lead.website.trim().length > 0)) {
          return false;
        }
      }

      if (lead.leadScore < filters.minScore) return false;
      
      if (filters.serviceFilter) {
        if (!lead.recommendedServices?.includes(filters.serviceFilter)) return false;
      }

      return true;
    });
  }, [leads, filters]);

  // Tab Counts based on the base filters
  const shortlistedCount = useMemo(() => baseFilteredLeads.filter(l => l.status === 'shortlisted').length, [baseFilteredLeads]);
  const followupCount = useMemo(() => baseFilteredLeads.filter(l => l.status === 'followup').length, [baseFilteredLeads]);
  const newCount = useMemo(() => baseFilteredLeads.filter(l => recentSearchIds.includes(l.id)).length, [baseFilteredLeads, recentSearchIds]);
  const allCount = baseFilteredLeads.length;

  // Final filtered and sorted leads
  const filteredLeads = useMemo(() => {
    return baseFilteredLeads
      .filter((lead) => {
        if (activeTab === 'new' && !recentSearchIds.includes(lead.id)) return false;
        if (activeTab === 'shortlisted' && lead.status !== 'shortlisted') return false;
        if (activeTab === 'followup' && lead.status !== 'followup') return false;
        // activeTab === 'all' shows everything
        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'score_desc') return b.leadScore - a.leadScore;
        if (filters.sortBy === 'score_asc') return a.leadScore - b.leadScore;
        if (filters.sortBy === 'reviews_desc') return b.reviewCount - a.reviewCount;
        if (filters.sortBy === 'rating_desc') return b.googleRating - a.googleRating;
        if (filters.sortBy === 'name_asc') return a.name.localeCompare(b.name);
        return 0;
      });
  }, [baseFilteredLeads, activeTab, filters.sortBy]);

  // Get list of unique recommended services for filter options
  const availableServices = useMemo(() => {
    const servicesSet = new Set<string>();
    leads.forEach((l) => l.recommendedServices?.forEach((s) => servicesSet.add(s)));
    return Array.from(servicesSet);
  }, [leads]);

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center space-y-6">
        <img src="/dp1.png" alt="LEADGEN AI Logo" className="h-24 w-24 object-cover rounded-full shadow-lg border-4 border-indigo-100 dark:border-indigo-900/50" />
        <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Loading LEADGEN AI...</p>
      </div>
    );
  }

  if (!session) {
    return <Login onSuccess={() => {}} />;
  }

  if (session.user.email !== 'siraj.kamaluddin@gmail.com') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 max-w-md w-full text-center">
          <AlertCircle className="h-12 w-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Unauthorized Access</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Your account ({session.user.email}) is not authorized to access this environment.
          </p>
          <button
            onClick={handleSignOut}
            className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col font-sans">
      <Header
        totalLeads={leads.length}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        onOpenExportModal={() => setShowExportModal(true)}
        onOpenAddModal={() => setShowAddModal(true)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <LeadSearchForm onSearch={handleSearchLeads} isLoading={isLoading} />

        {searchError && (
          <div className="bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-900 p-4 rounded-xl flex items-center justify-between text-xs text-rose-800 dark:text-rose-200">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{searchError}</span>
            </div>
            <button
              onClick={() => setSearchError(null)}
              className="font-bold underline ml-2 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {unsyncedLeads.length > 0 && (
          <div className="bg-amber-50 dark:bg-amber-950/80 border border-amber-200 dark:border-amber-900 p-4 rounded-xl flex items-center justify-between text-xs text-amber-800 dark:text-amber-200">
            <div className="flex items-center space-x-2">
              <Database className="h-4 w-4 shrink-0 text-amber-500" />
              <span>You have {unsyncedLeads.length} leads saved locally that aren't in your cloud database.</span>
            </div>
            <button
              onClick={handleSyncLocalLeads}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-1.5 px-3 rounded-lg ml-2 cursor-pointer transition flex items-center space-x-1"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Sync to Cloud</span>
            </button>
          </div>
        )}

        <DashboardStats leads={leads} />

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('new')}
            className={`flex items-center space-x-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'new' 
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300'
            }`}
          >
            <List className="h-4 w-4" />
            <span>Latest Search</span>
            <span className="ml-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 py-0.5 px-2 rounded-full text-xs">
              {newCount}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`flex items-center space-x-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'all' 
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300'
            }`}
          >
            <Database className="h-4 w-4" />
            <span>All Leads</span>
            <span className="ml-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 py-0.5 px-2 rounded-full text-xs">
              {allCount}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('shortlisted')}
            className={`flex items-center space-x-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'shortlisted' 
                ? 'border-amber-500 text-amber-600 dark:text-amber-400' 
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300'
            }`}
          >
            <Star className="h-4 w-4" />
            <span>Shortlisted</span>
            <span className="ml-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 py-0.5 px-2 rounded-full text-xs">
              {shortlistedCount}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('followup')}
            className={`flex items-center space-x-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'followup' 
                ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300'
            }`}
          >
            <CheckCircle className="h-4 w-4" />
            <span>Follow Up</span>
            <span className="ml-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 py-0.5 px-2 rounded-full text-xs">
              {followupCount}
            </span>
          </button>
        </div>

        <FilterControls
          filters={filters}
          onChangeFilters={(updated) => setFilters((prev) => ({ ...prev, ...updated }))}
          viewMode={viewMode}
          onChangeViewMode={(mode) => setViewMode(mode)}
          availableServices={availableServices}
        />

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
          <div className="flex items-center space-x-2">
            <span>
              Showing <strong className="text-slate-900 dark:text-white font-bold">{filteredLeads.length}</strong> of{' '}
              <strong className="text-slate-900 dark:text-white font-bold">{leads.length}</strong> total business leads
            </span>
            {filteredLeads.length < leads.length && (
              <span className="bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full text-[10px] font-semibold">
                Filtered
              </span>
            )}
          </div>
          {selectedLeadIds.length > 0 && (
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-blue-600 dark:text-blue-400">{selectedLeadIds.length} selected</span>
              <button onClick={() => handleBulkStatus('shortlisted')} className="px-2 py-1 bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-400 rounded transition font-medium">Shortlist</button>
              <button onClick={handleBulkDelete} className="px-2 py-1 bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-900/40 dark:text-rose-400 rounded transition font-medium">Delete</button>
            </div>
          )}
        </div>

        {viewMode === 'table' ? (
          <LeadTable 
            leads={filteredLeads} 
            selectedLeadIds={selectedLeadIds}
            onSelectLead={(lead) => setSelectedLead(lead)} 
            onUpdateStatus={handleUpdateStatus} 
            onToggleSelection={handleToggleSelection}
            onSelectAll={handleSelectAll}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLeads.map((lead) => (
              <LeadCard key={lead.id} lead={lead} onSelectLead={(lead) => setSelectedLead(lead)} onUpdateStatus={handleUpdateStatus} />
            ))}
          </div>
        )}
      </main>

      <footer className="mt-12 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <img src="/dp1.png" alt="Logo" className="h-5 w-5 object-cover rounded-full" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">LEADGEN AI</span>
            <span>— Discover &amp; Rank Commercial Business Prospects</span>
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            Built by BuildWithSiraj
          </div>
        </div>
      </footer>

      {selectedLead && (
        <LeadDetailModal 
          lead={selectedLead} 
          onClose={() => setSelectedLead(null)} 
          onSavePitch={handleSavePitch}
        />
      )}

      {showExportModal && (
        <ExportModal leads={filteredLeads} onClose={() => setShowExportModal(false)} />
      )}

      {showAddModal && (
        <AddCustomLeadModal
          onAddLead={handleAddCustomLead}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}

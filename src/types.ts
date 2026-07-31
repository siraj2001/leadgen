export type PriorityLevel = 'High Demand' | 'Medium Demand' | 'Low Demand' | 'Very Low';

export interface ScoreBreakdown {
  missingWebsite: boolean;      // +30
  oldWebsite: boolean;          // +20
  notMobileResponsive: boolean; // +15
  noSSL: boolean;               // +10
  noWhatsApp: boolean;          // +10
  poorSEO: boolean;             // +10
  fewReviews: boolean;          // +5
}

export interface BusinessLead {
  id: string;
  name: string;
  owner?: string;
  category: string;
  city: string;
  state?: string;
  country: string;
  website?: string;
  hasWebsite: boolean;
  email?: string;
  phone?: string;
  address: string;
  googleRating: number;
  reviewCount: number;
  industry: string;
  googleMapsUrl: string;
  leadScore: number; // 0 - 100
  priority: PriorityLevel;
  scoreBreakdown: ScoreBreakdown;
  scoreReasons: string[];
  recommendedServices: string[];
  savedAt?: string;
  notes?: string;
  saved_pitch?: string;
  status?: 'new' | 'shortlisted' | 'followup';
}

export interface LeadSearchParams {
  category: string;
  city: string;
  state: string;
  country: string;
}

export interface FilterOptions {
  searchQuery: string;
  priorityFilter: 'ALL' | PriorityLevel;
  serviceFilter: string;
  missingWebsiteOnly: boolean;
  minScore: number;
  sortBy: 'score_desc' | 'score_asc' | 'reviews_desc' | 'rating_desc' | 'name_asc';
}

import { BusinessLead } from '../types';

export const INITIAL_SAMPLE_LEADS: BusinessLead[] = [
  {
    id: 'lead-1',
    name: 'Ananda Bhavan Traditional Dining',
    owner: 'Srinivasan Raman',
    category: 'Restaurant',
    city: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    website: 'http://anandabhavan-chennai.com',
    hasWebsite: true,
    email: 'contact@anandabhavan-chennai.com',
    phone: '+91 44 2815 4321',
    address: '42 Usman Road, T. Nagar, Chennai, Tamil Nadu 600017',
    googleRating: 3.8,
    reviewCount: 42,
    industry: 'Food & Hospitality',
    googleMapsUrl: 'https://maps.google.com/?q=Ananda+Bhavan+Chennai',
    leadScore: 85,
    priority: 'High Demand',
    scoreBreakdown: {
      missingWebsite: false,
      oldWebsite: true,          // +20
      notMobileResponsive: true,  // +15
      noSSL: true,               // +10
      noWhatsApp: true,          // +10
      poorSEO: true,             // +10
      fewReviews: true,          // +5
    },
    scoreReasons: [
      'Website built in 2014 and is not mobile friendly',
      'Lacks modern HTTPS/SSL security protocol',
      'No instant WhatsApp order / reservation widget',
      'Low review count compared to neighborhood average (42 reviews)',
      'Meta descriptions and Google Business schema are unoptimized'
    ],
    recommendedServices: [
      'Website Redesign',
      'WhatsApp Integration',
      'Online Table Booking',
      'SEO & Google Business Profile Optimization',
      'Digital Food Menu with QR Code'
    ],
    savedAt: new Date().toISOString()
  },
  {
    id: 'lead-2',
    name: 'Al Wasl Specialist Dental Center',
    owner: 'Dr. Rashid Al Mansoori',
    category: 'Dental Clinic',
    city: 'Dubai',
    state: 'Dubai',
    country: 'UAE',
    website: '',
    hasWebsite: false,
    email: 'info@alwasldental.ae',
    phone: '+971 4 344 8899',
    address: 'Villa 14, Al Wasl Road, Jumeirah 1, Dubai, UAE',
    googleRating: 4.6,
    reviewCount: 118,
    industry: 'Healthcare & Wellness',
    googleMapsUrl: 'https://maps.google.com/?q=Al+Wasl+Specialist+Dental+Dubai',
    leadScore: 90,
    priority: 'High Demand',
    scoreBreakdown: {
      missingWebsite: true,       // +30
      oldWebsite: false,
      notMobileResponsive: false,
      noSSL: true,               // +10
      noWhatsApp: true,          // +10
      poorSEO: true,             // +10
      fewReviews: false,
    },
    scoreReasons: [
      'No official web domain or online booking portal found',
      'Missing SSL/Security infrastructure',
      'Lacks automated WhatsApp appointment confirmation',
      'High rating (4.6) with zero web conversion funnel represents lost high-ticket patient leads'
    ],
    recommendedServices: [
      'Website Development',
      'AI Patient Booking Chatbot',
      'WhatsApp API Integration',
      'Digital Patient Intake Form',
      'Google Analytics & Search Ads'
    ],
    savedAt: new Date().toISOString()
  },
  {
    id: 'lead-3',
    name: 'Prestige Realty & Housing',
    owner: 'Vikram Mehta',
    category: 'Real Estate',
    city: 'Bangalore',
    state: 'Karnataka',
    country: 'India',
    website: 'http://prestigerealty-housing.in',
    hasWebsite: true,
    email: 'sales@prestigerealty-housing.in',
    phone: '+91 80 4112 9000',
    address: '108 Indiranagar 100ft Road, Bangalore, Karnataka 560038',
    googleRating: 4.1,
    reviewCount: 31,
    industry: 'Real Estate & Construction',
    googleMapsUrl: 'https://maps.google.com/?q=Prestige+Realty+Housing+Bangalore',
    leadScore: 75,
    priority: 'Medium Demand',
    scoreBreakdown: {
      missingWebsite: false,
      oldWebsite: true,          // +20
      notMobileResponsive: true,  // +15
      noSSL: true,               // +10
      noWhatsApp: false,
      poorSEO: true,             // +10
      fewReviews: true,          // +5
    },
    scoreReasons: [
      'Legacy static website unable to render dynamic property listings on mobile devices',
      'Missing SSL encryption on contact form submission',
      'Poor localized SEO ranking for Bangalore luxury housing keywords',
      'Only 31 Google reviews for an active real estate firm'
    ],
    recommendedServices: [
      'Custom Property Portal Development',
      'Mobile Responsive Redesign',
      'Property Search Filter Dashboard',
      'Local SEO & Google Ads Management'
    ],
    savedAt: new Date().toISOString()
  },
  {
    id: 'lead-4',
    name: 'Iron Pulse Fitness Gym',
    owner: 'Alex Rivera',
    category: 'Gym & Fitness',
    city: 'Austin',
    state: 'Texas',
    country: 'USA',
    website: 'https://ironpulseaustin.com',
    hasWebsite: true,
    email: 'info@ironpulseaustin.com',
    phone: '+1 512 555 0192',
    address: '2400 S Lamar Blvd, Austin, TX 78704',
    googleRating: 4.8,
    reviewCount: 285,
    industry: 'Fitness & Sports',
    googleMapsUrl: 'https://maps.google.com/?q=Iron+Pulse+Fitness+Austin',
    leadScore: 45,
    priority: 'Low Demand',
    scoreBreakdown: {
      missingWebsite: false,
      oldWebsite: false,
      notMobileResponsive: false,
      noSSL: false,
      noWhatsApp: true,          // +10
      poorSEO: true,             // +10
      fewReviews: false,
    },
    scoreReasons: [
      'Modern, mobile-responsive website with active SSL certificate',
      'High Google review volume (285 reviews with 4.8 average)',
      'Opportunity for AI automated lead capture & membership trial scheduling'
    ],
    recommendedServices: [
      'AI Lead Nurturing Bot',
      'WhatsApp / SMS Membership Automation',
      'Member Portal & Class Booking System'
    ],
    savedAt: new Date().toISOString()
  },
  {
    id: 'lead-5',
    name: 'Lotus Wellness Spa & Ayurveda',
    owner: 'Deepa Rajan',
    category: 'Spa & Salon',
    city: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    website: '',
    hasWebsite: false,
    email: 'lotuswellnessspa@gmail.com',
    phone: '+91 44 4350 1122',
    address: '15 Sterling Road, Nungambakkam, Chennai, Tamil Nadu 600034',
    googleRating: 4.3,
    reviewCount: 19,
    industry: 'Beauty & Wellness',
    googleMapsUrl: 'https://maps.google.com/?q=Lotus+Wellness+Spa+Chennai',
    leadScore: 95,
    priority: 'High Demand',
    scoreBreakdown: {
      missingWebsite: true,       // +30
      oldWebsite: false,
      notMobileResponsive: false,
      noSSL: true,               // +10
      noWhatsApp: true,          // +10
      poorSEO: true,             // +10
      fewReviews: true,          // +5
    },
    scoreReasons: [
      'No website domain exists',
      'No SSL / security infrastructure',
      'No WhatsApp instant booking widget',
      'Poor online visibility and low review count (19 reviews)',
      'High footfall potential in high-income Nungambakkam neighborhood currently lost to competitors'
    ],
    recommendedServices: [
      'Website Development with Spa Booking Engine',
      'WhatsApp Appointment Scheduler',
      'Local SEO & Google Maps Marketing',
      'Customer Loyalty & Review Generator App'
    ],
    savedAt: new Date().toISOString()
  }
];

export const PRESET_SEARCH_EXAMPLES = [
  { label: 'Restaurants in Chennai', category: 'Restaurant', city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
  { label: 'Dental Clinics in Dubai', category: 'Dental Clinic', city: 'Dubai', state: 'Dubai', country: 'UAE' },
  { label: 'Real Estate in Bangalore', category: 'Real Estate', city: 'Bangalore', state: 'Karnataka', country: 'India' },
  { label: 'Gyms in Austin, TX', category: 'Gym & Fitness', city: 'Austin', state: 'Texas', country: 'USA' },
  { label: 'Spas in London', category: 'Spa & Salon', city: 'London', state: 'England', country: 'UK' },
  { label: 'Law Firms in Singapore', category: 'Legal Firm', city: 'Singapore', state: 'Singapore', country: 'Singapore' },
  { label: 'Auto Repair in Toronto', category: 'Auto Repair', city: 'Toronto', state: 'Ontario', country: 'Canada' },
];

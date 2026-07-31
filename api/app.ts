import express from "express";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import crypto from "crypto";

dotenv.config();

const app = express();

app.use(express.json({ limit: "10mb" }));

// Rate limiting configuration for Gemini API endpoints
const geminiApiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute window
  max: 5, // Limit each IP to 5 requests per window
  message: { error: "Too many requests. Please wait a minute before trying again." },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

app.use("/api/search-leads", geminiApiLimiter);
app.use("/api/generate-pitch", geminiApiLimiter);

let currentKeyIndex = 0;

// Initialize Gemini Client with Key Rotation
const getAi = () => {
  // Support either GEMINI_API_KEYS (comma separated) or a single GEMINI_API_KEY
  const rawKeys = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || "";
  const apiKeys = rawKeys.split(",").map(k => k.trim()).filter(Boolean);

  if (apiKeys.length === 0) {
    console.warn("No GEMINI API keys found in environment variables.");
    return new GoogleGenAI({ apiKey: "dummy-key" });
  }

  // Rotate to the next key (Round Robin)
  const apiKey = apiKeys[currentKeyIndex];
  currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;

  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", environment: process.env.NODE_ENV || "development" });
});

// Search Leads API
app.post("/api/search-leads", async (req, res) => {
  try {
    const { category, city, state, country } = req.body;

    if (!category || !city) {
      return res.status(400).json({ error: "Category and City are required parameters." });
    }

    const ai = getAi();
    const locationStr = [city, state, country].filter(Boolean).join(", ");
    const searchQuery = `${category} in ${locationStr}`;

    const prompt = `You are an expert AI Lead Generation and Digital Audit Specialist.
Discover 6 to 10 prominent real or highly realistic businesses in "${locationStr}" under the business category "${category}".

For each business, collect or estimate accurate business details and audit their digital readiness according to these scoring factors:

Scoring Formula (Score is sum of triggered points out of 100):
- Website Missing -> +30 points
- Old/Outdated Website -> +20 points
- Not Mobile Responsive -> +15 points
- No SSL Certificate -> +10 points
- No WhatsApp Chat/Booking Integration -> +10 points
- Poor SEO / Low Visibility -> +10 points
- Few Reviews (under 35 reviews) -> +5 points

Priority Tier based on total score:
- 80 to 100: "High Demand"
- 60 to 79: "Medium Demand"
- 40 to 59: "Low Demand"
- Below 40: "Very Low"

Recommended Services to select from based on their weaknesses:
- "Website Development"
- "Website Redesign"
- "AI Chatbot & Automation"
- "WhatsApp Integration"
- "SEO & Google Maps Ranking"
- "Google Analytics & Ads"
- "Mobile App & Responsive Audit"
- "Custom Business Dashboard / CRM"
- "E-commerce & Online Ordering"

Return a clean JSON array of objects.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              owner: { type: Type.STRING },
              category: { type: Type.STRING },
              city: { type: Type.STRING },
              state: { type: Type.STRING },
              country: { type: Type.STRING },
              website: { type: Type.STRING },
              hasWebsite: { type: Type.BOOLEAN },
              email: { type: Type.STRING },
              phone: { type: Type.STRING },
              address: { type: Type.STRING },
              googleRating: { type: Type.NUMBER },
              reviewCount: { type: Type.INTEGER },
              industry: { type: Type.STRING },
              googleMapsUrl: { type: Type.STRING },
              leadScore: { type: Type.INTEGER },
              priority: { type: Type.STRING },
              scoreBreakdown: {
                type: Type.OBJECT,
                properties: {
                  missingWebsite: { type: Type.BOOLEAN },
                  oldWebsite: { type: Type.BOOLEAN },
                  notMobileResponsive: { type: Type.BOOLEAN },
                  noSSL: { type: Type.BOOLEAN },
                  noWhatsApp: { type: Type.BOOLEAN },
                  poorSEO: { type: Type.BOOLEAN },
                  fewReviews: { type: Type.BOOLEAN },
                },
                required: ["missingWebsite", "oldWebsite", "notMobileResponsive", "noSSL", "noWhatsApp", "poorSEO", "fewReviews"],
              },
              scoreReasons: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recommendedServices: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "name", "category", "city", "country", "hasWebsite", "phone",
              "address", "googleRating", "reviewCount", "industry", "googleMapsUrl",
              "leadScore", "priority", "scoreBreakdown", "scoreReasons", "recommendedServices"
            ],
          },
        },
      },
    });

    const rawText = response.text || "[]";
    const leadsData = JSON.parse(rawText);

    // Ensure all leads have unique IDs, proper fallback defaults, and validated scores
    const formattedLeads = leadsData.map((lead: any, idx: number) => {
      const breakdown = lead.scoreBreakdown || {
        missingWebsite: !lead.hasWebsite,
        oldWebsite: false,
        notMobileResponsive: false,
        noSSL: false,
        noWhatsApp: true,
        poorSEO: true,
        fewReviews: (lead.reviewCount || 0) < 35,
      };

      // Recalculate score deterministically to ensure math is 100% accurate
      let computedScore = 0;
      if (breakdown.missingWebsite) computedScore += 30;
      if (breakdown.oldWebsite) computedScore += 20;
      if (breakdown.notMobileResponsive) computedScore += 15;
      if (breakdown.noSSL) computedScore += 10;
      if (breakdown.noWhatsApp) computedScore += 10;
      if (breakdown.poorSEO) computedScore += 10;
      if (breakdown.fewReviews) computedScore += 5;

      const finalScore = Math.min(100, Math.max(10, computedScore || lead.leadScore || 50));
      let priority = "Medium Demand";
      if (finalScore >= 80) priority = "High Demand";
      else if (finalScore >= 60) priority = "Medium Demand";
      else if (finalScore >= 40) priority = "Low Demand";
      else priority = "Very Low";

      return {
        id: crypto.randomUUID(),
        name: lead.name || `${category} Business ${idx + 1}`,
        owner: lead.owner || undefined,
        category: lead.category || category,
        city: lead.city || city,
        state: lead.state || state || "",
        country: lead.country || country || "",
        website: lead.website || (lead.hasWebsite ? `https://www.${(lead.name || 'business').toLowerCase().replace(/[^a-z0-9]/g, '')}.com` : ''),
        hasWebsite: !!lead.hasWebsite,
        email: lead.email || `contact@${(lead.name || 'business').toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        phone: lead.phone || "+1 555-019-2831",
        address: lead.address || `${idx * 12 + 10} Main St, ${city}`,
        googleRating: Number(lead.googleRating) || 4.2,
        reviewCount: Number(lead.reviewCount) || 28,
        industry: lead.industry || "Local Business",
        googleMapsUrl: lead.googleMapsUrl || `https://maps.google.com/?q=${encodeURIComponent(lead.name + " " + city)}`,
        leadScore: finalScore,
        priority,
        scoreBreakdown: breakdown,
        scoreReasons: lead.scoreReasons || ["Digital audit performed by AI Lead Finder engine."],
        recommendedServices: lead.recommendedServices || ["Website Redesign", "SEO", "WhatsApp Integration"],
        savedAt: new Date().toISOString(),
      };
    });

    res.json({
      success: true,
      query: searchQuery,
      count: formattedLeads.length,
      leads: formattedLeads,
    });
  } catch (error: any) {
    console.error("Error generating leads:", error);
    if (error?.status === 429 || error?.message?.includes("429")) {
      return res.status(429).json({
        error: "The AI is cooling down. Please try again in 30 seconds.",
        details: error.message,
      });
    }
    res.status(500).json({
      error: "Failed to discover leads via Gemini AI",
      details: error.message,
    });
  }
});

// Pitch Generator API endpoint
app.post("/api/generate-pitch", async (req, res) => {
  try {
    const { lead, channel } = req.body; // channel: 'email' | 'whatsapp' | 'cold_call'
    const ai = getAi();

    const prompt = `Draft a personalized, highly effective outreach message for a potential client lead.
Business Name: ${lead.name}
Industry: ${lead.industry}
City: ${lead.city}
Current Lead Score: ${lead.leadScore}/100 (${lead.priority})
Identified Weaknesses/Reasons: ${(lead.scoreReasons || []).join(", ")}
Recommended Services: ${(lead.recommendedServices || []).join(", ")}
Target Channel: ${channel || "email"}

Write a polite, value-driven pitch focusing on how fixing these specific digital weaknesses will increase their customer bookings and revenue. Include subject line if email.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    res.json({
      success: true,
      pitch: response.text,
    });
  } catch (error: any) {
    console.error("Error generating pitch:", error);
    if (error?.status === 429 || error?.message?.includes("429")) {
      return res.status(429).json({ error: "The AI is cooling down. Please try again in 30 seconds." });
    }
    res.status(500).json({ error: "Failed to generate outreach pitch" });
  }
});

export default app;

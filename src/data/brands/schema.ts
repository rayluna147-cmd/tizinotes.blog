export type VerificationStatus = 'verified' | 'partial' | 'draft';

export interface BrandPlan {
  name: string;
  monthlyPriceCny: number | null;
  annualPriceCny: number | null;
  trafficGb: number | null;
  trafficLabel?: string;
  trafficCycle: string;
  deviceLimit: string;
  isHeroPick?: boolean;
  notes?: string;
}

export interface SourceRecord {
  label: string;
  url?: string;
  recordedAt: string;
  note: string;
}

export interface BrandRecord {
  rank: number;
  brandId: string;
  brandName: string;
  slug: string;
  aliases: string[];
  positioning: string;
  rankingReason: string;
  description: string;
  promoCode: string;
  featuredPickNote?: string;
  plans: BrandPlan[];
  monthlyPrice: string;
  annualPrice: string;
  traffic: string;
  trafficCycle: string;
  routes: string[];
  protocols: string[];
  nodeRegions: string[];
  platforms: string[];
  ipTypes: string[];
  aiSupportNote: string;
  streamingNote: string;
  performance: {
    peakStabilityNote: string;
    latencyNote: string;
    measurementStatus: string;
  };
  affiliateUrl: string | null;
  officialWebsite: string | null;
  sourceRecords: SourceRecord[];
  verificationStatus: VerificationStatus;
  lastUpdated: string;
}

export type CountryCode = "US" | "CA";

export type CertificationType =
  | "Medicare-Certified"
  | "Provincial Health"
  | "Private-Pay"
  | "Accredited Non-Profit";

export interface CmsQualityMetrics {
  timely_care_pct: number | null;
  walking_improved_pct: number | null;
  bed_transfer_improved_pct: number | null;
  bathing_improved_pct: number | null;
  breathing_improved_pct: number | null;
  medication_mgmt_pct: number | null;
  discharge_to_community?: string;
  preventable_readmissions?: string;
  preventable_hospitalizations?: string;
  episode_count?: number | null;
}

export interface Provider {
  provider_id: string;
  name: string;
  country: CountryCode;
  street_address: string;
  city: string;
  state_province: string;
  postal_code: string;
  phone: string;
  toll_free_phone?: string;
  certification_type: CertificationType;
  ownership_type?: string;
  certification_date?: string;
  coverage_area?: string;
  languages?: string[];
  services: string[];
  quality_rating: number | null;
  cms_metrics?: CmsQualityMetrics;
  source_url: string;
  website?: string;
  notes?: string;
  is_sponsored: boolean;
}

export interface ProvidersApiResponse {
  count: number;
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  source: string;
  country: CountryCode;
  facets?: {
    all: number;
    privatePay: number;
    nonProfit: number;
    provincial: number;
  };
  providers: Provider[];
  error?: string;
  details?: string;
}

export type InquiryType =
  | "featured_placement"
  | "new_listing"
  | "update_listing"
  | "acquire_domain"
  | "Acquire homevisit.ai";

export interface ClaimPayload {
  inquiryType: InquiryType;
  companyName?: string;
  contactName: string;
  contactEmail: string;
  phone?: string;
  country?: CountryCode;
  stateProvince?: string;
  city?: string;
  website?: string;
  ccnOrLicense?: string;
  offerUsd?: string;
  services?: string[];
  notes?: string;
  message?: string;
  noPhiConfirmed?: boolean;
  companyFax?: string; // honeypot
}

import type { CountryCode } from "../types/provider";

export interface RegionInfo {
  code: string;
  name: string;
  country: CountryCode;
  featuredCity?: string;
  officialResourceName?: string;
  officialResourceUrl?: string;
  intakePhone?: string;
}

export const US_REGIONS: RegionInfo[] = [
  { code: "AL", name: "Alabama", country: "US", featuredCity: "Birmingham" },
  { code: "AK", name: "Alaska", country: "US", featuredCity: "Anchorage" },
  { code: "AZ", name: "Arizona", country: "US", featuredCity: "Phoenix" },
  { code: "AR", name: "Arkansas", country: "US", featuredCity: "Little Rock" },
  { code: "CA", name: "California", country: "US", featuredCity: "Los Angeles" },
  { code: "CO", name: "Colorado", country: "US", featuredCity: "Denver" },
  { code: "CT", name: "Connecticut", country: "US", featuredCity: "Hartford" },
  { code: "DE", name: "Delaware", country: "US", featuredCity: "Wilmington" },
  { code: "DC", name: "District of Columbia", country: "US", featuredCity: "Washington" },
  { code: "FL", name: "Florida", country: "US", featuredCity: "Miami" },
  { code: "GA", name: "Georgia", country: "US", featuredCity: "Atlanta" },
  { code: "HI", name: "Hawaii", country: "US", featuredCity: "Honolulu" },
  { code: "ID", name: "Idaho", country: "US", featuredCity: "Boise" },
  { code: "IL", name: "Illinois", country: "US", featuredCity: "Chicago" },
  { code: "IN", name: "Indiana", country: "US", featuredCity: "Indianapolis" },
  { code: "IA", name: "Iowa", country: "US", featuredCity: "Des Moines" },
  { code: "KS", name: "Kansas", country: "US", featuredCity: "Wichita" },
  { code: "KY", name: "Kentucky", country: "US", featuredCity: "Louisville" },
  { code: "LA", name: "Louisiana", country: "US", featuredCity: "New Orleans" },
  { code: "ME", name: "Maine", country: "US", featuredCity: "Portland" },
  { code: "MD", name: "Maryland", country: "US", featuredCity: "Baltimore" },
  { code: "MA", name: "Massachusetts", country: "US", featuredCity: "Boston" },
  { code: "MI", name: "Michigan", country: "US", featuredCity: "Detroit" },
  { code: "MN", name: "Minnesota", country: "US", featuredCity: "Minneapolis" },
  { code: "MS", name: "Mississippi", country: "US", featuredCity: "Jackson" },
  { code: "MO", name: "Missouri", country: "US", featuredCity: "St. Louis" },
  { code: "MT", name: "Montana", country: "US", featuredCity: "Billings" },
  { code: "NE", name: "Nebraska", country: "US", featuredCity: "Omaha" },
  { code: "NV", name: "Nevada", country: "US", featuredCity: "Las Vegas" },
  { code: "NH", name: "New Hampshire", country: "US", featuredCity: "Manchester" },
  { code: "NJ", name: "New Jersey", country: "US", featuredCity: "Newark" },
  { code: "NM", name: "New Mexico", country: "US", featuredCity: "Albuquerque" },
  { code: "NY", name: "New York", country: "US", featuredCity: "New York" },
  { code: "NC", name: "North Carolina", country: "US", featuredCity: "Charlotte" },
  { code: "ND", name: "North Dakota", country: "US", featuredCity: "Fargo" },
  { code: "OH", name: "Ohio", country: "US", featuredCity: "Columbus" },
  { code: "OK", name: "Oklahoma", country: "US", featuredCity: "Oklahoma City" },
  { code: "OR", name: "Oregon", country: "US", featuredCity: "Portland" },
  { code: "PA", name: "Pennsylvania", country: "US", featuredCity: "Philadelphia" },
  { code: "PR", name: "Puerto Rico", country: "US", featuredCity: "San Juan" },
  { code: "RI", name: "Rhode Island", country: "US", featuredCity: "Providence" },
  { code: "SC", name: "South Carolina", country: "US", featuredCity: "Charleston" },
  { code: "SD", name: "South Dakota", country: "US", featuredCity: "Sioux Falls" },
  { code: "TN", name: "Tennessee", country: "US", featuredCity: "Nashville" },
  { code: "TX", name: "Texas", country: "US", featuredCity: "Houston" },
  { code: "UT", name: "Utah", country: "US", featuredCity: "Salt Lake City" },
  { code: "VT", name: "Vermont", country: "US", featuredCity: "Burlington" },
  { code: "VA", name: "Virginia", country: "US", featuredCity: "Richmond" },
  { code: "WA", name: "Washington", country: "US", featuredCity: "Seattle" },
  { code: "WV", name: "West Virginia", country: "US", featuredCity: "Charleston" },
  { code: "WI", name: "Wisconsin", country: "US", featuredCity: "Milwaukee" },
  { code: "WY", name: "Wyoming", country: "US", featuredCity: "Cheyenne" },
];

export const CA_REGIONS: RegionInfo[] = [
  {
    code: "AB",
    name: "Alberta",
    country: "CA",
    featuredCity: "Calgary",
    officialResourceName: "Alberta Health Services Home Care",
    officialResourceUrl: "https://www.albertahealthservices.ca/",
    intakePhone: "811",
  },
  {
    code: "BC",
    name: "British Columbia",
    country: "CA",
    featuredCity: "Vancouver",
    officialResourceName: "HealthLink BC — Home & Community Care",
    officialResourceUrl: "https://www.healthlinkbc.ca/",
    intakePhone: "811",
  },
  {
    code: "MB",
    name: "Manitoba",
    country: "CA",
    featuredCity: "Winnipeg",
    officialResourceName: "Manitoba Health Home Care Program",
    officialResourceUrl: "https://wrha.mb.ca/home-care/",
    intakePhone: "204-788-8330",
  },
  {
    code: "NB",
    name: "New Brunswick",
    country: "CA",
    featuredCity: "Fredericton",
    officialResourceName: "New Brunswick Extra-Mural Program",
    officialResourceUrl: "https://extramuralnb.ca/",
    intakePhone: "1-844-982-7367",
  },
  {
    code: "NL",
    name: "Newfoundland and Labrador",
    country: "CA",
    featuredCity: "St. John's",
    officialResourceName: "NL Health Services Home Support",
    officialResourceUrl: "https://www.gov.nl.ca/hcs/",
    intakePhone: "709-752-4835",
  },
  {
    code: "NS",
    name: "Nova Scotia",
    country: "CA",
    featuredCity: "Halifax",
    officialResourceName: "Nova Scotia Health Continuing Care",
    officialResourceUrl: "https://www.nshealth.ca/continuing-care",
    intakePhone: "1-800-225-7225",
  },
  {
    code: "NT",
    name: "Northwest Territories",
    country: "CA",
    featuredCity: "Yellowknife",
    officialResourceName: "NWT Home & Community Care",
    officialResourceUrl: "https://www.hss.gov.nt.ca/en/services/home-and-community-care",
    intakePhone: "867-767-9030",
  },
  {
    code: "NU",
    name: "Nunavut",
    country: "CA",
    featuredCity: "Iqaluit",
    officialResourceName: "Nunavut Home & Continuing Care",
    officialResourceUrl: "https://www.gov.nu.ca/en/health/home-community-and-continuing-care",
    intakePhone: "867-975-5776",
  },
  {
    code: "ON",
    name: "Ontario",
    country: "CA",
    featuredCity: "Toronto",
    officialResourceName: "Ontario Health atHome",
    officialResourceUrl: "https://ontariohealthathome.ca/",
    intakePhone: "1-833-515-1234",
  },
  {
    code: "PE",
    name: "Prince Edward Island",
    country: "CA",
    featuredCity: "Charlottetown",
    officialResourceName: "Health PEI Home Care",
    officialResourceUrl: "https://www.princeedwardisland.ca/en/information/health-pei/home-care-program",
    intakePhone: "902-368-4790",
  },
  {
    code: "QC",
    name: "Quebec",
    country: "CA",
    featuredCity: "Montreal",
    officialResourceName: "Santé Québec — CLSC Home Support (Info-Santé 811)",
    officialResourceUrl: "https://www.quebec.ca/en/health",
    intakePhone: "811",
  },
  {
    code: "SK",
    name: "Saskatchewan",
    country: "CA",
    featuredCity: "Saskatoon",
    officialResourceName: "Saskatchewan Health Authority Home Care",
    officialResourceUrl: "https://www.saskhealthauthority.ca/",
    intakePhone: "811",
  },
  {
    code: "YT",
    name: "Yukon",
    country: "CA",
    featuredCity: "Whitehorse",
    officialResourceName: "Yukon Home Care Program",
    officialResourceUrl: "https://yukon.ca/en/health-and-wellness/home-care/learn-about-home-care-program",
    intakePhone: "1-877-667-5774",
  },
];

export const ALL_REGIONS: RegionInfo[] = [...US_REGIONS, ...CA_REGIONS];

export function getRegionsByCountry(country: CountryCode): RegionInfo[] {
  return country === "US" ? US_REGIONS : CA_REGIONS;
}

export function getRegionInfo(country: CountryCode, code: string): RegionInfo | undefined {
  const upper = code.toUpperCase();
  return getRegionsByCountry(country).find((r) => r.code === upper);
}

export const US_SERVICES = [
  "Nursing",
  "Physical Therapy",
  "Occupational Therapy",
  "Speech Pathology",
  "Medical Social Services",
  "Home Health Aide",
] as const;

export const CA_SERVICES = [
  "Nursing",
  "Personal Support",
  "Dementia Care",
  "Companionship",
  "Physiotherapy",
  "Occupational Therapy",
  "Palliative Care",
  "Post-Op Recovery",
  "Respite Care",
] as const;

export const POPULAR_US_STATES = ["CA", "TX", "FL", "NY", "IL", "PA", "OH", "MI", "GA", "NC", "WA", "MA"];
export const POPULAR_CA_PROVINCES = ["ON", "BC", "AB", "QC", "MB", "NS", "SK", "NB"];

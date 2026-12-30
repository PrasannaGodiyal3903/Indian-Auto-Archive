export type OriginGroup =
  | "Indian"
  | "Japanese"
  | "Korean"
  | "German"
  | "European"
  | "American"
  | "Chinese"
  | "Luxury & Performance";

export type BodyType =
  | "Hatchback"
  | "Sedan"
  | "Compact SUV"
  | "SUV"
  | "MUV"
  | "Luxury SUV"
  | "Sports Car"
  | "Electric Vehicle"
  | "Hybrid Vehicle"
  | "Off-roader";

export type FuelType =
  | "Petrol"
  | "Turbo Petrol"
  | "Diesel"
  | "CNG"
  | "Electric"
  | "Hybrid";

export type VehicleStatus =
  | "Active"
  | "Newly Launched"
  | "Upcoming"
  | "Discontinued"
  | "Historical"
  | "Fleet Only"
  | "On Hold / Unconfirmed";

export type GalleryCategory = "Exterior" | "Interior" | "Technology" | "Details";

export type LaunchCategory =
  | "Newly launched"
  | "Recently announced"
  | "Upcoming launches"
  | "Facelifts"
  | "New generations"
  | "New variants"
  | "Electric vehicle launches"
  | "Discontinued models"
  | "Price revisions";

export type SpecCategory =
  | "Engine"
  | "Transmission"
  | "Performance"
  | "Dimensions"
  | "Suspension"
  | "Brakes"
  | "Tyres"
  | "Safety"
  | "Comfort"
  | "Infotainment"
  | "Exterior"
  | "Interior"
  | "Ownership";

export type AssetViewType =
  | "Hero"
  | "Front"
  | "Rear"
  | "Side"
  | "Front Three-Quarter"
  | "Rear Three-Quarter"
  | "Interior"
  | "Dashboard"
  | "Wheels"
  | "Headlights"
  | "Taillights"
  | "Model3D";

export interface SourceAttribution {
  sourceName: string;
  sourceUrl?: string;
  verificationDate: string; // ISO YYYY-MM-DD
  claimType?: "Official" | "Manufacturer-claimed" | "Reported" | "Claimed (ARAI)" | "Real-world" | "Verified Test" | "Unavailable";
}

export interface Manufacturer {
  id: string;
  name: string;
  slug: string;
  country: string;
  originGroup: OriginGroup;
  foundedYear: number;
  indiaEntryYear: number;
  headquarters: string;
  accentColor: string;
  description: string;
  logoMonogram: string;
  notableModels: string[];
  activeInIndia: boolean;
  officialWebsite?: string;
}

export interface SpecificationItem {
  id: string;
  category: SpecCategory;
  name: string;
  value: string;
  unit?: string;
  attribution?: SourceAttribution;
}

export interface VehicleAsset {
  id: string;
  type: "image" | "glb" | "gltf" | "brochure";
  url: string;
  viewType: AssetViewType;
  galleryCategory?: GalleryCategory;
  caption: string;
  colorName?: string;
  is3D: boolean;
  licenseInformation: string;
  attributionAuthor?: string;
  sourceUrl?: string;
  sourceType?: "manufacturer" | "commons";
  mediaKind?: "Photograph" | "CGI render" | "Manufacturer promotional image";
  isReferenceGenerationPhoto?: boolean;
  photoAuditNote?: string;
}

export interface VariantColorOption {
  name: string;
  hex: string;
  dualToneRoofHex?: string;
  finish: "Metallic" | "Solid" | "Matte" | "Dual-Tone";
  paintCode?: string;
  isApproximateSwatch?: boolean;
  specialEdition?: boolean;
  discontinued?: boolean;
  notes?: string;
  availableOnVariantIds?: string[];
}

export interface VehicleVariant {
  id: string;
  name: string;
  trimLevel: string;
  availableTrims?: string[];
  modelYear: number;
  engineLabel: string;
  fuelType: FuelType;
  transmission: string;
  driveType: string;
  priceMinInr: number | null;
  priceMaxInr: number | null;
  priceType: "Ex-showroom" | "Historical Launch Ex-showroom" | "Estimated" | "Unavailable";
  priceCity: string;
  priceDate: string;
  powerBhp: number | null;
  powerPs?: number | null;
  torqueNm: number | null;
  displacementCc: number | null;
  mileageKmpl: string | null;
  mileageType: "Claimed (ARAI)" | "Real-world" | "Range (ARAI)" | "Unavailable";
  zeroToHundredSec: number | null;
  topSpeedKmph: number | null;
  kerbWeightKg: number | null;
  seatingCapacity: number;
  bootSpaceL: number | null;
  groundClearanceMm: number | null;
  isReferenceVariant?: boolean;
  keyHighlights: string[];
  specifications: SpecificationItem[];
}

export interface VehicleGeneration {
  id: string;
  name: string;
  generationCode: string;
  modelYear: number;
  startYear: number;
  endYear: number | null;
  faceliftInformation: string;
  platformArchitecture: string;
  editorialSummary: string;
  safetyRating?: {
    authority: string;
    testYear: number;
    adultStars: number;
    adultScore: string;
    childStars?: number;
    childScore?: string;
    bodyshellRating?: string;
    sourceUrl?: string;
  };
  hasVerified3DModel: boolean;
  model3DNote: string;
  model3DUrl?: string;
  paintOptions: VariantColorOption[];
  assets: VehicleAsset[];
  variants: VehicleVariant[];
  sources: SourceAttribution[];
}

export interface Vehicle {
  id: string;
  manufacturerId: string;
  manufacturerSlug: string;
  manufacturerName: string;
  name: string;
  slug: string;
  bodyType: BodyType;
  secondaryCategories?: BodyType[];
  segment: string;
  introductionYear: number;
  discontinuedYear: number | null;
  discontinuedDate?: string | null;
  status: VehicleStatus;
  availabilityCategory?: "Private Retail" | "Commercial / Fleet" | "CBU Import" | "Limited Allocation" | "Not On Sale" | "Announced";
  officialUrl?: string;
  lastVerifiedDate?: string;
  replacedBySlug?: string;
  replacesSlug?: string;
  tagline: string;
  description: string;
  historicalSignificance?: string;
  isFeatured: boolean;
  isHistoricalIcon: boolean;
  recentlyAddedRank?: number;
  heroImageUrl: string;
  heroImageAlt: string;
  heroImageCredit: string;
  marketPriceReference?: { amount: number; date: string; source: string };
  photoMatchStatus?: "exact-current" | "global-equivalent" | "pre-facelift-reference" | "pending-photo";
  generations: VehicleGeneration[];
}

export interface HistoricalMilestone {
  id: string;
  year: number;
  decade: "1950s–1970s" | "1980s" | "1990s" | "2000s" | "2010s" | "2020s";
  manufacturerName: string;
  manufacturerSlug: string;
  modelName: string;
  slug: string;
  productionPeriod: string;
  bodyType: string;
  engineInfo: string;
  historicalContext: string;
  notableFeatures: string[];
  generationsSummary: string;
  imageUrl?: string;
  imageCredit: string;
  sourceUrl?: string;
  linkedVehicleSlug?: string;
  linkedVehicleYear?: number;
}

export interface EditorialStory {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  readTimeMinutes: number;
  publishedDate: string;
  excerpt: string;
  coverImageUrl?: string;
  linkedHref: string;
  accentLabel: string;
}

export interface MarketLaunchRecord {
  id: string;
  manufacturer: string;
  manufacturerSlug: string;
  modelName: string;
  vehicleSlug?: string;
  modelYear?: number;
  category: LaunchCategory;
  categories?: LaunchCategory[];
  announcementDate?: string | null;
  revealDate?: string | null;
  bookingStartDate?: string | null;
  launchDate?: string | null;
  expectedLaunchDate?: string | null;
  deliveryStartDate?: string | null;
  startingPriceLabel?: string | null;
  powertrain: string;
  keySpecs: string[];
  summary: string;
  imageUrl?: string | null;
  launchStatus: "Launched" | "Announced" | "Upcoming" | "Deliveries Pending" | "Discontinued" | "Price Revised";
  sourceLinks: { title: string; url: string; publishedDate?: string }[];
  lastVerifiedDate: string;
}

export interface FilterState {
  query: string;
  manufacturer: string;
  bodyType: string;
  fuelType: string;
  transmission: string;
  priceSegment: string;
  minPrice: number;
  maxPrice: number;
  seating: string;
  sort: "featured" | "price-asc" | "price-desc" | "power-desc" | "recent" | "alpha";
}

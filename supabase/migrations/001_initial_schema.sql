-- Indian Auto Archive — PostgreSQL / Supabase Relational Schema
-- Migration 001: Initial core entities, indexes, and RLS read policies

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS manufacturers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  country TEXT NOT NULL,
  origin_group TEXT NOT NULL CHECK (
    origin_group IN (
      'Indian',
      'Japanese',
      'Korean',
      'German',
      'European',
      'American',
      'Chinese',
      'Luxury & Performance'
    )
  ),
  founded_year INTEGER,
  india_entry_year INTEGER,
  logo_url TEXT,
  description TEXT NOT NULL,
  headquarters TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  manufacturer_id UUID NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  body_type TEXT NOT NULL CHECK (
    body_type IN (
      'Hatchback',
      'Sedan',
      'Compact SUV',
      'SUV',
      'MUV',
      'Luxury SUV',
      'Sports Car',
      'Electric Vehicle',
      'Hybrid Vehicle',
      'Off-roader'
    )
  ),
  segment TEXT NOT NULL,
  introduction_year INTEGER NOT NULL,
  discontinued_year INTEGER,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Discontinued', 'Historical', 'Upcoming')),
  description TEXT NOT NULL,
  historical_significance TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_historical_icon BOOLEAN NOT NULL DEFAULT FALSE,
  added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (manufacturer_id, slug)
);

CREATE TABLE IF NOT EXISTS generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  generation_code TEXT,
  model_year INTEGER NOT NULL,
  start_year INTEGER NOT NULL,
  end_year INTEGER,
  facelift_information TEXT,
  platform_architecture TEXT,
  safety_authority TEXT,
  safety_test_year INTEGER,
  adult_safety_stars NUMERIC(2,1),
  adult_safety_score TEXT,
  child_safety_stars NUMERIC(2,1),
  child_safety_score TEXT,
  bodyshell_rating TEXT,
  editorial_summary TEXT,
  has_verified_3d_model BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (vehicle_id, model_year, name)
);

CREATE TABLE IF NOT EXISTS variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  generation_id UUID NOT NULL REFERENCES generations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  trim_level TEXT NOT NULL,
  model_year INTEGER NOT NULL,
  engine_label TEXT NOT NULL,
  fuel_type TEXT NOT NULL CHECK (
    fuel_type IN ('Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid', 'Turbo Petrol')
  ),
  transmission TEXT NOT NULL,
  drive_type TEXT NOT NULL DEFAULT 'FWD',
  price_min BIGINT, -- in INR (ex-showroom)
  price_max BIGINT, -- in INR (ex-showroom)
  price_type TEXT NOT NULL DEFAULT 'Ex-showroom',
  price_city TEXT,
  price_date TEXT,
  is_reference_variant BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (generation_id, name, model_year, engine_label, transmission)
);

CREATE TABLE IF NOT EXISTS specifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES variants(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (
    category IN (
      'Engine',
      'Transmission',
      'Performance',
      'Dimensions',
      'Suspension',
      'Brakes',
      'Tyres',
      'Safety',
      'Comfort',
      'Infotainment',
      'Exterior',
      'Interior',
      'Ownership'
    )
  ),
  specification_name TEXT NOT NULL,
  specification_value TEXT NOT NULL,
  unit TEXT,
  claim_type TEXT CHECK (claim_type IN ('Official', 'Claimed (ARAI)', 'Real-world', 'Verified Test', 'Unavailable')),
  source_name TEXT,
  source_url TEXT,
  verification_date DATE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS vehicle_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  generation_id UUID NOT NULL REFERENCES generations(id) ON DELETE CASCADE,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('image', 'glb', 'gltf', 'hdr', 'brochure')),
  asset_url TEXT NOT NULL,
  caption TEXT,
  color_name TEXT,
  license_information TEXT NOT NULL,
  attribution_author TEXT,
  source_url TEXT,
  is_3d BOOLEAN NOT NULL DEFAULT FALSE,
  view_type TEXT NOT NULL CHECK (
    view_type IN (
      'Hero',
      'Front',
      'Rear',
      'Side',
      'Front Three-Quarter',
      'Rear Three-Quarter',
      'Interior',
      'Dashboard',
      'Wheels',
      'Headlights',
      'Taillights',
      'Model3D'
    )
  ),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS variant_features (
  variant_id UUID NOT NULL REFERENCES variants(id) ON DELETE CASCADE,
  feature_id UUID NOT NULL REFERENCES features(id) ON DELETE CASCADE,
  availability TEXT NOT NULL CHECK (availability IN ('Standard', 'Optional', 'Not Available', 'Not Officially Verified')),
  PRIMARY KEY (variant_id, feature_id)
);

CREATE TABLE IF NOT EXISTS editorial_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  category TEXT NOT NULL,
  read_time_minutes INTEGER NOT NULL,
  published_date DATE NOT NULL,
  cover_image_url TEXT,
  featured_vehicle_slug TEXT,
  excerpt TEXT NOT NULL,
  body TEXT NOT NULL
);

-- Indexes for fast search, filtering, and joins
CREATE INDEX IF NOT EXISTS idx_vehicles_manufacturer ON vehicles(manufacturer_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_body_type ON vehicles(body_type);
CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);
CREATE INDEX IF NOT EXISTS idx_generations_vehicle ON generations(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_variants_generation ON variants(generation_id);
CREATE INDEX IF NOT EXISTS idx_variants_fuel ON variants(fuel_type);
CREATE INDEX IF NOT EXISTS idx_variants_price ON variants(price_min, price_max);
CREATE INDEX IF NOT EXISTS idx_specifications_variant ON specifications(variant_id);
CREATE INDEX IF NOT EXISTS idx_specifications_category ON specifications(category);
CREATE INDEX IF NOT EXISTS idx_vehicle_assets_generation ON vehicle_assets(generation_id);

-- Row Level Security (public read-only archive)
ALTER TABLE manufacturers ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE specifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE features ENABLE ROW LEVEL SECURITY;
ALTER TABLE variant_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE editorial_stories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read manufacturers" ON manufacturers FOR SELECT USING (true);
CREATE POLICY "Public read vehicles" ON vehicles FOR SELECT USING (true);
CREATE POLICY "Public read generations" ON generations FOR SELECT USING (true);
CREATE POLICY "Public read variants" ON variants FOR SELECT USING (true);
CREATE POLICY "Public read specifications" ON specifications FOR SELECT USING (true);
CREATE POLICY "Public read vehicle_assets" ON vehicle_assets FOR SELECT USING (true);
CREATE POLICY "Public read features" ON features FOR SELECT USING (true);
CREATE POLICY "Public read variant_features" ON variant_features FOR SELECT USING (true);
CREATE POLICY "Public read editorial_stories" ON editorial_stories FOR SELECT USING (true);

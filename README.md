# Indian Auto Archive

An editorial automotive encyclopedia, interactive 3D showroom, comparison studio, and historical archive documenting automobiles available in the Indian market.

## Architecture

- **Frontend**: Next.js 15 (App Router), TypeScript, React 19, Tailwind CSS, Framer Motion, Recharts, Lucide Icons, Zustand
- **3D Showroom**: Three.js, React Three Fiber, Drei (WebGL PBR metallic paint shaders, studio/outdoor environments, orbit camera presets, dynamic GLB/GLTF loader, ErrorBoundary & WebGL capability guard)
- **Backend / API**: Next.js Route Handlers (`/api/vehicles`, `/api/manufacturers`, `/api/search`) with Zod validation
- **Database Schema**: PostgreSQL / Supabase migration ready at [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)

## Key Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Cinematic dark-studio homepage with featured cars, 27 manufacturers, categories, history, and editorial spotlights |
| `/explore` | Multi-faceted search, filtering (manufacturer, body style, fuel, gearbox, seating), and sorting |
| `/manufacturers` | Filterable directory across Indian, Japanese, Korean, German, European, American, Chinese & Luxury marques |
| `/cars/tata/altroz/2021` | **Benchmark Reference Dossier** — 2021 Tata Altroz iTurbo XT (Midtown Grey), live Variant Explorer (XE/XM/XT/XZ/XZ+/Diesel), 13-category spec accordion, Global NCAP 2020 breakdown & source attribution |
| `/showroom` | Interactive React Three Fiber 3D Showroom with camera presets, environment presets, paint shader customization, and local `.glb`/`.gltf` model attachment |
| `/compare` & `/compare/tata-altroz-vs-hyundai-i20` | Side-by-side comparison studio (2–3 vehicles) with difference highlighting and telemetry charts |
| `/history` | Decade- and manufacturer-filterable timeline of 15 iconic Indian automobiles (1957–2021) |
| `/favourites` | Persistent personal garage stored in browser storage |

## Setup & Running Locally

```powershell
cd indian-auto-archive
npm install --legacy-peer-deps
Copy-Item .env.example .env.local
npm run dev
```

Verify TypeScript & Production Build:

```powershell
npm run typecheck
npm run build
```

## Current Lineup & Zero-AI Media Policy

1. **Catalog coverage**: The catalog includes active and discontinued records. Explore excludes records marked discontinued. Current availability and specifications still require further manufacturer-by-manufacturer verification.
2. **Zero AI-Generated Images**: Displayed catalog imagery is sourced from manufacturer India websites and brochures. Only reviewed model matches are displayed. Manufacturer imagery may include renders and remains subject to manufacturer copyright. Publication rights must be established separately. Attribution and source links are recorded in [`public/images/ATTRIBUTION.json`](public/images/ATTRIBUTION.json) and shown in the media viewer.
3. **No Fabricated Specs**: Missing manufacturer figures are explicitly marked as unavailable rather than invented.
4. **3D Accuracy Rule**: Generic placeholder car meshes are **never** substituted under a real-world vehicle's identity. Model-specific 3D buttons appear only when a verified model URL is attached. The standalone showroom supports local `.glb` / `.gltf` uploads.

Run `node scripts/audit-images.cjs --write` to regenerate the image audit and `python scripts/audit_catalog.py` to check catalog structure. See [QA_REPORT.md](QA_REPORT.md) for verification results and outstanding work.


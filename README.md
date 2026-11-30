# Explore Bangladesh

> **Discover Every Corner of Bangladesh** • বাংলাদেশের প্রতিটি কোণ আবিষ্কার করুন

A modern, responsive, trilingual (**Bengali**, **English**, **Hindi**) national travel & tourism web platform covering all **8 divisions**, **64 districts**, featured **upazilas**, tourist attractions, interactive GIS maps, accommodations, local cuisine, travel itineraries, and budget estimation across Bangladesh.

---

## Features

- **Interactive Bangladesh-Only Map:** Powered by Leaflet and verified `geoBoundaries` ADM0/ADM2 GeoJSON polygons for all 64 districts. Features division color-coding, hover tooltips, clickable districts, attraction markers, 5 map modes (`Bangladesh Only`, `Standard`, `Satellite`, `Terrain`, `Dark`) strictly masked to Bangladesh's national border, geolocation ("Near Me"), and fullscreen mode.
- **3D Satellite & 360° Experiences:** Powered by MapLibre GL JS and an interactive panoramic viewer (displayed only on destinations where 3D/360° media exists).
- **Complete Geographical Hierarchy:** `Bangladesh → Division (/division/:slug) → District (/district/:slug) → Upazila (/upazila/:slug) → Tourist Place (/places/:slug)` with breadcrumbs everywhere.
- **Trilingual Support (`bn` / `en` / `hi`):** Built with `i18next` and persisted in `localStorage`.
- **Global Search Engine:** Instant search across divisions, districts, upazilas, places, categories, hotels, food, and travel guides with Bengali/English/Hindi matching, aliases (e.g., `কক্সবাজার`, `sea beach`), keyboard navigation, and recent searches.
- **Travel Planner & Budget Calculator:** Multi-day itinerary builder with stop reordering, route polyline map, distance & driving time estimates, BDT cost breakdown, local saving, and print-friendly layout.
- **Hotels, Local Food & Travel Guides:** Filterable regional directories with transparent demo notices and external live-rate links.
- **Wishlist, Profile & 64-District Tracker:** Persistent local wishlist, saved itineraries, and a 64-district visited progress tracker.
- **Admin Dashboard:** Recharts analytics, verification queue overview, and Zod-validated destination creation form.
- **Mobile-First Responsive Design:** Optimized down to `390px` viewports with a mobile drawer and bottom navigation bar.

---

## Tech Stack

- **Core:** React 18, TypeScript, Vite, React Router DOM v6
- **Styling & UI:** Tailwind CSS, Lucide React, Framer Motion
- **State & Data:** Zustand (persisted), TanStack Query, React Hook Form + Zod
- **Maps & GIS:** Leaflet, React Leaflet, MapLibre GL JS, OpenStreetMap, geoBoundaries GeoJSON
- **i18n & Charts:** i18next, react-i18next, Recharts

---

## Getting Started

### Prerequisites

- Node.js `v16.16+` (Node `18+` recommended)
- npm `v8+`

### Installation

```bash
git clone <your-repository-url>
cd "Travel +"
npm install
```

### Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

```env
# Optional: Live OpenWeatherMap API key (shows clean fallback UI if omitted)
VITE_OPENWEATHER_API_KEY=

# Optional: Future backend integration
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_PROJECT_ID=
```

### Run Commands

```bash
# Development server
npm run dev

# Type-check & production build
npm run build

# Preview production build
npm run preview
```

---

## Project Structure

```text
├── public/data/
│   ├── bangladesh-boundary.geojson   # National outline (geoBoundaries ADM0)
│   └── bangladesh-districts.geojson  # 64 district polygons (geoBoundaries ADM2)
├── src/
│   ├── app/                          # App.tsx, router.tsx (lazy-loaded routes)
│   ├── components/                   # layout/, maps/, destinations/, search/, ui/, weather/
│   ├── data/                         # divisions, districts, upazilas, places, categories, hotels, foods, transport, guides
│   ├── hooks/                        # useLanguage.ts, useDocumentTitle.ts
│   ├── locales/                      # bn/, en/, hi/ translation files
│   ├── pages/                        # All route pages
│   ├── services/                     # dataService.ts, weatherService.ts
│   ├── store/                        # useAppStore.ts
│   ├── types/                        # TypeScript interfaces
│   └── utils/                        # maps.ts, distance.ts, budget.ts, cn.ts
└── .env.example
```

---

## Data & Attribution

- **Administrative Boundaries:** [geoBoundaries](https://www.geoboundaries.org/) Open License (`BGD ADM0` & `BGD ADM2`).
- **Map Tiles:** OpenStreetMap contributors, Esri World Imagery, OpenTopoMap, CartoDB.
- **Photography:** Unsplash Open License (attributed per image).
- **Pricing & Weather Integrity:** Estimated budgets include a clear disclaimer; live weather is never fabricated when `VITE_OPENWEATHER_API_KEY` is not configured.

---

## Deployment

Build the static bundle with `npm run build` and deploy `dist/` to **Vercel**, **Netlify**, or **Cloudflare Pages** with SPA fallback (`/* → /index.html`).

---

## License

MIT


# Drachen-Arena

Personal Klasse 2 German spelling game. Installable offline PWA (Vite + Preact + TypeScript + vite-plugin-pwa).

- Product: [PRODUCT.md](PRODUCT.md)
- Plan: [PLAN.md](PLAN.md)

## Dev

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
npm run preview   # serve dist/ locally (service worker active)
```

## Backend

Sync server and admin panel (Laravel + Filament): [backend/](backend/). The game finds it through `VITE_API_URL` (`.env.development`, `.env.production`).

## Deploy

Laravel Forge static site, web directory `/dist`, Quick Deploy on `main`.
Deploy script and nginx snippet: [deploy/](deploy/).
Backend: its own Forge site, see [deploy/forge-backend.md](deploy/forge-backend.md).

# Drachen-Arena backend

Laravel 12 + Filament 5 + SQLite. Keeps one saved game per child so the same game opens on
several devices. Plan: [../plan/v1-20-backend-sync.md](../plan/v1-20-backend-sync.md).

- `POST /api/register` – a device introduces itself (random device id, child's name, its state) → a player without a login, and a token.
- `POST /api/login` – login + password (set in the panel) → the device joins that player.
- `GET /api/state`, `PUT /api/state` – read and save the state. A save names the rev it built on; an old rev gets `409` with the current state and the app merges.
- `/admin` – Filament panel: registered players, set login + password, see crystals, dragons, devices.

The state is opaque JSON owned by the app (`src/engine/sync.ts`). The server never merges.

## Local

```sh
composer install
cp .env.example .env && php artisan key:generate
touch storage/app/database.sqlite && php artisan migrate
php artisan make:filament-user      # panel admin
php artisan serve                   # http://localhost:8000, the game's dev default
php artisan test
```

## Production (Forge)

Site root `backend/`, web directory `/public`. See [../deploy/forge-backend.md](../deploy/forge-backend.md).

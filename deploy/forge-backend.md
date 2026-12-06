# Forge setup – backend (`api.drachen.webchefs.software`)

A second Forge site on the same server, from the same repo as the game.

- Repository `wch-kuba/drachen-arena`, branch `main`, **root directory `backend`**, web directory `/public`.
- PHP 8.2 or newer with `pdo_sqlite` (Forge's PHP has it).
- No database to create: SQLite at `storage/app/database.sqlite`. `storage/` is shared across zero-downtime releases, so the file survives every deploy.
- HTTPS: Let's Encrypt.
- Push to deploy: on. (Every push to `main` then deploys both sites.)

## Deploy script

```sh
composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader
touch storage/app/database.sqlite
php artisan migrate --force
php artisan filament:assets
php artisan optimize
```

If Forge runs the script from the repo root instead of `backend/`, put `cd backend` first.

## Environment (`.env` in Forge)

```
APP_NAME=Drachen-Arena
APP_ENV=production
APP_DEBUG=false
APP_KEY=            # php artisan key:generate --show
APP_URL=https://api.drachen.webchefs.software
CORS_ALLOWED_ORIGINS=https://drachen.webchefs.software
DB_CONNECTION=sqlite
SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=sync
LOG_CHANNEL=stack
LOG_LEVEL=warning
```

## Once

- Panel admin: `php artisan make:filament-user` (Forge → site → Commands, or SSH). Panel: `/admin`.
- Backup: copy `storage/app/database.sqlite` nightly (Forge scheduler: `cp` to a dated file, or Forge backups).

## Check

```sh
curl -sI https://api.drachen.webchefs.software/up            # 200
curl -s  https://api.drachen.webchefs.software/api/state     # {"error":"unauthenticated"}
curl -sI -X OPTIONS https://api.drachen.webchefs.software/api/state \
  -H 'Origin: https://drachen.webchefs.software' -H 'Access-Control-Request-Method: PUT' | grep -i access-control
```

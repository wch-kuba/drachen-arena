# Part 20 – Backend & sync (same game on every device)

**Goal:** the child's game (crystals, dragons, lands, trophies, word progress) lives on our own server too, so it opens on the iPad and the iPhone alike. Asked for by the user on 2026-12-06.

← [Back to plan](../PLAN.md)

## Decisions (2026-12-06)

- **This replaces "child data never leaves the device".** The user decided: the child's first name (as typed in the app) and the game state are stored on our own server. No third party, no tracking, no e-mail. See PRODUCT.md.
- **Stack:** Laravel 12 + Filament 5 + SQLite in `backend/` of this repo. Served from its own Forge site, `https://api.drachen.webchefs.software` (the game stays a static site). The game's origin is allowed by CORS; the token travels in a header, no cookies.
- **Semi-registration:** the app makes a random device id on first start. Once the child has a name it calls `POST /api/register` with the device id, the name and the whole state. The server makes a **player without a login** and gives the device a token. Nothing to do for the child. So the existing iPad registers itself, points and dragons included, on its first start after the update.
- **Login:** the admin (the user) opens the Filament panel, finds the new player (name, crystals, dragons, device), sets a **login + password** and sends them to the mother. On another device: "Anmelden" → the device joins that player and gets the state.
- **What is stored about a device:** its random id, the hash of its token, the browser's user agent (to tell iPad from iPhone), last seen. **No IP address** is stored (it is personal data and not needed to find the record).
- **Offline first, unchanged:** the game reads and writes IndexedDB as before and never waits for the network. Sync runs in the background: after changes (1.5 s later), on start, when the app comes back to the front, when the network returns.
- **One state per player, with a rev.** A save names the rev it built on. If another device saved in between the server answers `409` with the current state; the app merges and saves again. The server never merges.
- **Merge (only when two devices changed the game apart, or at login):** the profile that earned more crystals (then more rounds) wins (earned = shown + taken for wrong taps, Part 21, + spent in the Drachenmarkt, Part 22: it only goes up, so neither is undone by an older copy); dragons are joined by kind (higher stage kept), open lands and trophies are joined; word progress is taken per word from the device that saw it last. Nothing is taken away. Crystals earned apart on two devices at the same time are **not** added up (the bigger total wins); with one child this is rare.
- **Device settings stay on the device:** sound and ambience are not synced.
- **Schema:** the state carries the storage schema. A device with an older app does not touch a newer state (it waits for its app update); a newer app upgrades an older state with the normal migrations.
- **Two phases (user, 2026-12-06).** Phase A: backend live, the existing iPad registers itself and uploads its game; we check in the panel that everything arrived. Phase B, in a later session and only after that check: the login screen in the app and the second device. Until then no screen can log in, so no device ever takes a game from the server.
- **Safety net:** before a state from the server replaces the device's own, the device keeps its old profile and progress under the `backup` key in IndexedDB.
- **Not now:** logout, changing the password in the app, several children on one device, e-mail, password reset (the admin sets a new one in the panel). Deleting a player in the panel deletes all its data.

## Tasks

### Backend (`backend/`)
- [x] Laravel + Filament scaffold, SQLite in `storage/app` (shared across Forge releases), no frontend build.
- [x] `players` (name, login, password hash, state JSON, rev, copies for the panel) and `devices` (device id, token hash, user agent, last seen).
- [x] API: `POST /api/register`, `POST /api/login`, `GET /api/state`, `PUT /api/state`; token middleware; rate limits (login: 8 misses per 5 min per login + IP).
- [x] Filament: players list (name, login, crystals, dragons, devices, last save), edit (login, password; game facts, dragons, lands, devices read-only), delete. Players can't be made by hand.
- [x] Feature tests (register, re-register, save, conflict, login, throttle, CORS, panel).

### App, phase A (register and upload)
- [x] `engine/merge.ts`: snapshot of the state, merge rules. Tests.
- [x] `engine/sync.ts`: device id, register, push, pull, conflict, login; never throws into the game. Tests with a fake server.
- [x] `engine/storage.ts`: sync meta, `saveAll` with backup, `upgradeParts` (older state → today's schema). Tests.
- [x] `engine/game.tsx`: start sync after load, mark changes, apply a pulled state.
- [x] `VITE_API_URL` (`.env.production`, `.env.development`); no URL → sync off.

### Deploy, phase A (by hand, with the user; one step per message)
- [x] DNS: `api.drachen.webchefs.software` → the Forge server.
- [x] Forge site: repo `drachen-arena`, root `backend`, web directory `/public`, PHP 8.2+, deploy script and `.env` from `deploy/forge-backend.md`, HTTPS.
- [x] `php artisan make:filament-user` on the server.
- [x] Merge to `main`, update the app on the iPad → the player shows up in the panel with the right name, crystals, dragons and device.
- [x] Play one round → "Last save" and the crystals in the panel follow.
- [ ] Nightly copy of `storage/app/database.sqlite` (Forge backup or a cron `cp`).

### Phase B (started 2026-12-07, after the user saw the child's game in the panel)
- [x] Brief (outline agreed 2026-12-06, built 2026-12-07): quiet text entries, native inputs, gold button, coral messages. Recorded in DESIGN.md › Login.
- [x] Login screen (`#/anmelden`, preview `#/anmelden-fehler`), entries on Welcome and Home (only with a sync server and while the game has no login), strings.
- [ ] Forge: the backend site follows `main` instead of `feat/backend-sync`.
- [ ] Set login + password in the panel, log in on the iPhone → same crystals and dragons; play a round on one, see it on the other.

**Asked by the user on 2026-12-07:**
- *Stay logged in:* yes. A device's token never expires; it ends only when the app's data is wiped or the device is deleted in the panel.
- *Saved after every step:* yes, 1.5 s after each finished task or profile change; offline changes wait on the device.
- *Two devices at once:* not blocked (a lock would need the server and break offline play). Each device takes the newer game when it comes to the front; changes made apart are merged (see Decisions).

## Done when
Phase A: the iPad's existing game shows up in the panel by itself and follows every round. Phase B: with the login set there, the iPhone opens the same game; a round played on either device shows on the other after it comes to the front; with no network both keep working and catch up later.

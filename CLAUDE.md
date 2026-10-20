# Kontext für KI-Assistenten

Kleine Web-App für einen eingeschränkten Benutzerkreis.

## Stack

- **Backend:** PocketBase (Version siehe `ARG PB_VERSION` im `Dockerfile`), SQLite, JS-Hooks
- **Frontend:** Vue 3 (`<script setup lang="ts">`), Vue Router, PocketBase JS-SDK, Vite
- **Deployment:** Docker-Image, GitHub Actions, Caddy als Reverse Proxy. Frontend wird von PocketBase aus `pb_public` ausgeliefert (gleiche Domain).

## Struktur

```
web/src/lib/pb.ts          PocketBase-Client (new PocketBase('/'))
web/src/lib/auth.ts        Login-Status, Login per Link/Code (OTP), Logout
web/src/router.ts          Routen; alles ausser meta.public verlangt Login
web/src/views/             Seiten (HomeView = Beispiel, ersetzen)
pb/pb_migrations/          Schema als Migrationen (versioniert!)
pb/pb_hooks/*.pb.js        Serverlogik (eigene Routen, Events)
deploy/docker-compose.yml  Produktions-Compose (nicht lokal verwenden)
```

## Lokal starten

```bash
./scripts/pb.sh serve                  # PocketBase auf :8090
cd web && npm run dev                  # Vite auf :5173 (Proxy auf /api und /_)
```

## Regeln

1. **Sprache:** UI-Texte auf Deutsch, Schweizer Rechtschreibung (kein ß, «Anführungszeichen»).
2. **Schema nur über Migrationen.** Neue Collections/Felder: entweder lokal im Admin-UI ändern (PocketBase schreibt dann automatisch eine Migration nach `pb/pb_migrations/`) oder eine Migration von Hand schreiben. Migrationen immer committen. In Produktion ist `--automigrate=false`; dort nie das Schema im Admin-UI ändern.
3. **Zugriff immer über API Rules** (`listRule`, `viewRule`, `createRule`, `updateRule`, `deleteRule`). `null` = nur Superuser, `""` = alle (auch ohne Login!). Standard für Benutzerdaten: `@request.auth.id != ''` plus Besitzer-Prüfung. Nie `""` setzen ohne ausdrücklichen Grund.
4. **Keine Selbstregistrierung.** `users.createRule` bleibt `null`. Benutzer legt der Admin an.
5. **Geheimnisse** nur über Umgebungsvariablen / GitHub-Secrets, nie im Code.
6. Kleine, verständliche Komponenten; keine zusätzlichen Bibliotheken ohne Grund (kein UI-Framework, kein Pinia, solange nicht nötig).
7. Vor dem Abschluss: `cd web && npm run build && npm run typecheck`.

## PocketBase ab v0.23: häufige Fehlerquellen

Viele Beispiele im Internet und in Trainingsdaten sind veraltet (vor v0.23). Gültig ist:

**JS-SDK**
- `pb.authStore.record` (nicht `.model`), `pb.authStore.isValid`, `pb.authStore.onChange((token, record) => …)`
- `pb.collection('users').authWithPassword(email, pw)`, `.authRefresh()`, `.requestOTP(email)` → `{ otpId }`, `.authWithOTP(otpId, code)`, `.authWithOAuth2({ provider })`, `.listAuthMethods()`
- Admins heissen **Superuser** (Collection `_superusers`), nicht `admins`
- Filter mit Parametern: `pb.filter('owner = {:id}', { id })` statt String-Verkettung

**API Rules**
- Request-Daten: `@request.body.feld` (nicht `@request.data`)
- `@request.body.feld:isset`, `@request.auth.id`, `@collection.andere.feld`

**Migrationen** (`pb/pb_migrations/<timestamp>_<name>.js`)
```js
/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const c = new Collection({
    type: "base",
    name: "beispiel",
    listRule: "@request.auth.id != ''",
    fields: [
      { name: "titel", type: "text", required: true },
      { name: "created", type: "autodate", onCreate: true, onUpdate: false },
      { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
  })
  app.save(c)
}, (app) => {
  app.delete(app.findCollectionByNameOrId("beispiel"))
})
```
- Felder heissen `fields` (nicht `schema`), Optionen stehen direkt im Feld (nicht unter `options`)
- `created`/`updated` werden bei Base-Collections **nicht** automatisch angelegt → als `autodate`-Felder angeben
- Relation auf Benutzer: `collectionId: "_pb_users_auth_"`

**Hooks** (`pb/pb_hooks/*.pb.js`)
- Event-Hooks müssen `e.next()` aufrufen: `onRecordCreateRequest((e) => { …; e.next() }, "collection")`
- Eigene Route: `routerAdd("GET", "/api/app/…", (e) => e.json(200, {…}))`; mit Login: `routerAdd(…, handler, $apis.requireAuth())`
- Jeder Handler läuft isoliert: keine Variablen von ausserhalb des Handlers verwenden; gemeinsamen Code mit `require(\`${__hooks}/datei.js\`)` laden
- Datenbank: `$app.findRecordById(…)`, `$app.findRecordsByFilter(…)`, `$app.save(record)`

Bei Unsicherheit: Doku unter https://pocketbase.io/docs/ (JS-Teil: «Extend with JavaScript») prüfen und die lokal generierte Typdatei `pb/pb_data/types.d.ts` lesen.

## Login

- Standard: Login-Link per E-Mail (OTP). Die E-Mail-Vorlage steht in `pb/pb_migrations/1760000000_users_login.js`; der Link führt auf `/auth/link?otpId=…&code=…` (`LinkLoginView.vue`).
- Passwort-Login und OAuth (z. B. Microsoft) werden automatisch angezeigt, wenn sie im Admin-UI aktiviert sind.
- App-Name, App-URL und SMTP kommen in Produktion aus Umgebungsvariablen (`pb/pb_hooks/main.pb.js`).

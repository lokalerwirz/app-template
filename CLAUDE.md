# Kontext für KI-Assistenten

Kleine Web-App für einen eingeschränkten Benutzerkreis.

**Zuerst lesen:** `docs/<app>.md` (Zweck, Kontext, Roadmap, Technik) und `docs/domänenmodell.md` (Entitäten, Regeln, Glossar). Neue Apps füllen die Vorlagen `docs/app.md` und `docs/domänenmodell.md` aus.

## Stack

- **Backend:** PocketBase (Version siehe `ARG PB_VERSION` im `Dockerfile`), SQLite, JS-Hooks
- **Frontend:** Vue 3 (`<script setup lang="ts">`), Vue Router, PocketBase JS-SDK (typisiert), Vite
- **UI:** Tailwind CSS 4 (`@tailwindcss/vite`), shadcn-vue (Basis `neutral`, Icons `lucide`)
- **Tests:** Vitest, Tests neben dem Code (`*.test.ts`)
- **Deployment:** Docker-Image, GitHub Actions, Caddy als Reverse Proxy. Frontend wird von PocketBase aus `pb_public` ausgeliefert (gleiche Domain).

## Struktur

```
web/src/lib/pb.ts          PocketBase-Client als TypedPocketBase
web/src/lib/auth.ts        Login-Status, Login per Code (OTP) und Passwort, Logout
web/src/lib/datum.ts       Tag ↔ Datenbankwert (siehe Regeln)
web/src/router.ts          Routen; alles ausser meta.public verlangt Login
web/src/style.css          Theme (CSS-Variablen, --marke = App-Farbe)
web/src/components/ui/     shadcn-vue-Basiskomponenten (button, card, dialog, input, label)
web/src/components/AppNavigation.vue  Navigation (Einträge oben in der Datei)
web/src/features/<name>/   Ein Ordner pro Fachbereich: Seite, Komponenten, Datenzugriff, Tests
web/src/features/notizen/  Beispiel (Liste, Formular, Löschen mit Rückfrage, Realtime) – ersetzen
web/src/views/             Allgemeine Seiten (Login)
web/src/types/pocketbase-types.ts  Generierte Typen (npm run typegen, committen)
docs/                      Fachliche Doku der App (siehe oben)
pb/pb_migrations/          Schema als Migrationen (versioniert!)
pb/pb_hooks/*.pb.js        Serverlogik (eigene Routen, Events)
deploy/docker-compose.yml  Produktions-Compose (nicht lokal verwenden)
```

## Lokal starten

```bash
./scripts/pb.sh migrate up             # Migrationen anwenden
./scripts/pb.sh serve                  # PocketBase auf :8090
cd web && npm run dev                  # Vite auf :5173 (Proxy auf /api und /_)
cd web && npm run typegen              # Typen nach Schemaänderung neu erzeugen
cd web && npm test                     # Tests
```

## Regeln

1. **Sprache:** UI-Texte auf Deutsch, Schweizer Rechtschreibung (kein ß, «Anführungszeichen»).
2. **Schema nur über Migrationen.** Neue Collections/Felder: entweder lokal im Admin-UI ändern (PocketBase schreibt dann automatisch eine Migration nach `pb/pb_migrations/`) oder eine Migration von Hand schreiben. Migrationen immer committen. In Produktion ist `--automigrate=false`; dort nie das Schema im Admin-UI ändern.
3. **Zugriff immer über API Rules** (`listRule`, `viewRule`, `createRule`, `updateRule`, `deleteRule`). `null` = nur Superuser, `""` = alle (auch ohne Login!). Standard für Benutzerdaten: `@request.auth.id != ''` plus Besitzer-Prüfung. Nie `""` setzen ohne ausdrücklichen Grund.
4. **Keine Selbstregistrierung.** `users.createRule` bleibt `null`. Benutzer legt der Admin an.
5. **Geheimnisse** nur über Umgebungsvariablen / GitHub-Secrets, nie im Code.
6. **UI mit Tailwind und shadcn-vue.** Kleine, verständliche Komponenten. Fehlt eine shadcn-Komponente, nach Vorlage unter `components/ui/` ergänzen. Weitere Bibliotheken (auch Pinia o. ä.) nur nach Rückfrage. Bedienelemente mindestens 44 px hoch.
7. **Abschluss:** `cd web && npm run build && npm run typecheck && npm test` ohne Fehler.
8. **Erst besprechen, dann umsetzen.** Bei grösseren Änderungen zuerst kurz den Plan vorlegen und auf Freigabe warten.
9. **Tokensparsam arbeiten.** Nur lesen, was nötig ist; gezielt suchen statt ganze Ordner lesen; knapp antworten.
10. **Tag ohne Uhrzeit** wird als `JJJJ-MM-TT 12:00:00.000Z` gespeichert (Helfer in `lib/datum.ts`). So bleibt der Tag in jeder Zeitzone gleich.
11. **Nach Schemaänderung** `npm run typegen` ausführen und `src/types/pocketbase-types.ts` committen.

## Benennung im Code

- Fachbegriffe, Variablen, Funktionen, Dateien, Collections und Felder auf **Deutsch** (`notizen`, `erledigt`, `NotizListe.vue`, `notizLoeschen()`).
- In Bezeichnern **keine Umlaute**: ä → ae, ö → oe, ü → ue (`loeschen`, `beschaeftigt`). In UI-Texten und Kommentaren normal schreiben.
- Framework-Konventionen bleiben englisch: `use…` (Composables), `props`, `emit`, `onMounted`, Ordner wie `components/`, `views/`, `lib/`, System-Felder wie `id`, `created`, `updated`.

## PocketBase ab v0.23: häufige Fehlerquellen

Viele Beispiele im Internet und in Trainingsdaten sind veraltet (vor v0.23). Gültig ist:

**JS-SDK**
- `pb.authStore.record` (nicht `.model`), `pb.authStore.isValid`, `pb.authStore.onChange((token, record) => …)`
- `pb.collection('users').authWithPassword(email, pw)`, `.authRefresh()`, `.requestOTP(email)` → `{ otpId }`, `.authWithOTP(otpId, code)`, `.listAuthMethods()`
- Fehler sind `ClientResponseError` mit `.status` (0 = kein Netz)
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
- `onServe` gibt es im JS nicht (mehr). Für Startlogik `onBootstrap((e) => { e.next(); … })`: zuerst `e.next()`, dann sind App und Einstellungen geladen
- Event-Hooks müssen `e.next()` aufrufen: `onRecordCreateRequest((e) => { …; e.next() }, "collection")`
- Eigene Route: `routerAdd("GET", "/api/app/…", (e) => e.json(200, {…}))`; mit Login: `routerAdd(…, handler, $apis.requireAuth())`
- Jeder Handler läuft isoliert: keine Variablen von ausserhalb des Handlers verwenden; gemeinsamen Code mit `require(\`${__hooks}/datei.js\`)` laden
- Datenbank: `$app.findRecordById(…)`, `$app.findRecordsByFilter(…)`, `$app.save(record)`

Bei Unsicherheit: Doku unter https://pocketbase.io/docs/ (JS-Teil: «Extend with JavaScript») prüfen und die lokal generierte Typdatei `pb/pb_data/types.d.ts` lesen.

## Login

- Standard: **6-stelliger Code per E-Mail** (OTP), 15 Minuten gültig. Kein Link, weil ein Link auf dem Handy oft im falschen Browser statt in der App öffnet. Kein zweiter Faktor (MFA aus).
- **Passwort** ist als Alternative möglich (der Admin setzt es im Admin-UI). **OAuth** ist aus.
- Ein Login gilt **ein Jahr** (`authToken.duration`) und wird bei jedem Start verlängert (`refreshAuth()` in `main.ts`). Abgemeldet wird nur bei Status 401, 403 oder 404, nicht bei fehlendem Netz.
- Einstellungen und E-Mail-Vorlage: `pb/pb_migrations/1760000002_users_login_code.js`. Login-Seite: `views/LoginView.vue`.
- App-Name, App-URL und SMTP kommen in Produktion aus Umgebungsvariablen (`pb/pb_hooks/main.pb.js`).

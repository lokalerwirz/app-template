# Auftrag: Vorlage aktualisieren

Dez 2, 2026 · @Martin

> Dieses Dokument ist ein Auftrag, keine bleibende Doku. Der PR, der es umsetzt, löscht es wieder. Was bleibt, steht danach in `CLAUDE.md` und `README.md`.

## Ziel

Die Vorlage bekommt, was jede App braucht, und bleibt sonst simpel. Kein PWA, kein Offline-Cache, keine zusätzliche Realtime-Schicht.

## 1. Fehlerkorrektur PocketBase 0.39

`pb/pb_hooks/main.pb.js` verwendet `onServe`. Das gibt es in PocketBase 0.39 im JS nicht mehr. Stattdessen `onBootstrap` verwenden und darin zuerst `e.next()` aufrufen, damit App und Einstellungen geladen sind. Sonst greifen App-Name, App-URL und SMTP aus den Umgebungsvariablen nicht.

## 2. Login

- **Code statt Link:** 6-stelliger Code per E-Mail, 15 Minuten gültig; Login gilt ein Jahr (`authToken.duration`) und wird bei jedem Start verlängert; kein zweiter Faktor. Neue Migration. Grund: Ein Link öffnet sich auf dem Handy oft im Browser statt in der App, in der man angemeldet sein will.
- **Passwort** bleibt möglich (der Admin setzt es), **OAuth** aus.
- `LinkLoginView.vue` und die Route `/auth/link` entfernen. Die Login-Seite zeigt: E-Mail → Code anfordern → Code eingeben; Passwort als Alternative.
- `refreshAuth()` meldet nur bei 401, 403 oder 404 ab, nicht bei fehlendem Netz.

## 3. UI

- **Stack:** Tailwind CSS 4 (`@tailwindcss/vite`) und shadcn-vue (Basis `neutral`, Icons `lucide`). Basiskomponenten in `components/ui/`: button, card, dialog, input, label.
- **Navigation:** unten auf dem Handy, in der Kopfzeile ab `lg`; Einträge als Liste oben in `AppNavigation.vue`. Kopfzeile mit App-Titel aus `/api/app/info`.
- **`style.css`:** Theme mit CSS-Variablen, neutral; eine Variable `--marke` für die App-Farbe. Keine Google-Fonts. Bedienelemente mindestens 44 px hoch.
- **Beispiel** `notes` als `features/notizen/`: Liste, Formular, Löschen mit Rückfrage. Die einfache Realtime-Anmeldung des bisherigen Beispiels bleibt.

## 4. Typen und Tests

- `pocketbase-typegen` (`npm run typegen`), `src/types/pocketbase-types.ts` committen; `lib/pb.ts` gibt den Client als `TypedPocketBase` zurück.
- Vitest (`npm test`), Tests neben dem Code (`*.test.ts`).

## 5. CLAUDE.md

- Stack und Struktur nachführen (Tailwind, shadcn-vue, Typen, Tests, `features/<name>/`).
- «Lokal starten» um `migrate up`, `typegen` und `npm test` ergänzen.
- Regel 6: UI mit Tailwind und shadcn-vue, weitere Bibliotheken nur nach Rückfrage.
- Regel 7: Abschluss mit `build`, `typecheck` und `test`.
- Neue Regeln: «Erst besprechen, dann umsetzen»; «Tokensparsam arbeiten»; ein Tag (ohne Uhrzeit) wird als `JJJJ-MM-TT 12:00:00.000Z` gespeichert.
- Neuer Abschnitt «Benennung im Code»: Fachbegriffe, Variablen und Dateien auf Deutsch, ohne Umlaute in Bezeichnern (ä → ae usw.); Framework-Konventionen bleiben englisch (`use…`, `props`, `emit`).
- Konvention: `docs/<app>.md` (Zweck, Kontext, Roadmap, Technik) und `docs/domänenmodell.md` (Entitäten, Regeln, Glossar); `CLAUDE.md` verweist zuerst darauf.
- Abschnitt «Login» nachführen.

## Abnahme

- `cd web && npm run build && npm run typecheck && npm test` ohne Fehler.
- Lokal: Login mit Code und mit Passwort; Notizen erfassen und löschen; Navigation auf Handy und Desktop.
- Dieses Dokument ist gelöscht, `CLAUDE.md` ist nachgeführt.

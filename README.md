# App-Vorlage: Vue + PocketBase

Vorlage für kleine Web-Apps mit Login für einen eingeschränkten Benutzerkreis.

- **Login per Link** (E-Mail mit Einmal-Link/Code), optional Passwort oder OAuth
- **Keine Selbstregistrierung:** Benutzer werden im Admin-UI erfasst
- **Ein Container pro App**, Daten in einem Docker-Volume
- **Automatisches Deployment** bei `git push` auf `main`
- **HTTPS automatisch** über Caddy, jede App unter `<name>.apps.<domain>`

Einrichtung und Ablauf für neue Apps: siehe [SETUP.md](SETUP.md).
Regeln und Hinweise für die KI: siehe [CLAUDE.md](CLAUDE.md).

## Schnellstart lokal

```bash
./scripts/pb.sh superuser upsert ich@example.ch EinLangesPasswort
./scripts/pb.sh serve                  # Terminal 1
cd web && npm install && npm run dev   # Terminal 2 → http://localhost:5173
```

Unter Windows am einfachsten in WSL arbeiten.

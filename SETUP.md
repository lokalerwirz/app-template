# Einrichtung

Teil A machst du **einmal**. Teil B für **jede neue App** (ca. 5 Minuten).

```
Laptop ──git push──▶ GitHub Actions ──Image──▶ GHCR
                          │
                          └─SSH──▶ VPS: Caddy (HTTPS) ──▶ App-Container (PocketBase + Vue)
```

---

## Teil A – Einmalige Einrichtung

### A1. Domain

1. Domain kaufen, z. B. bei Infomaniak (`meinedomain.ch`).
2. Im DNS einen Wildcard-Eintrag auf die IP des VPS setzen:

   | Typ | Name | Wert |
   |---|---|---|
   | A | `*.apps` | `<IPv4 des Servers>` |
   | AAAA | `*.apps` | `<IPv6 des Servers>` (falls vorhanden) |

   Danach ist jede App unter `<name>.apps.meinedomain.ch` erreichbar, ohne weitere DNS-Arbeit.

> **Zum Testen ohne Domain:** `<name>.<IP-mit-Bindestrichen>.sslip.io` (z. B. `notizen.203-0-113-10.sslip.io`) zeigt automatisch auf die IP. Das Zertifikat kann wegen Let's-Encrypt-Limits manchmal scheitern, daher nur als Übergang nutzen.

### A2. Deploy-Schlüssel erzeugen (auf deinem Rechner)

```bash
ssh-keygen -t ed25519 -f ~/.ssh/github-deploy -N "" -C github-deploy
cat ~/.ssh/github-deploy.pub     # Public Key, brauchst du in A3
```

### A3. Server vorbereiten

Ordner `server/` auf den VPS kopieren und das Skript ausführen:

```bash
scp -r server/ ich@<server>:~/app-server
ssh ich@<server>
cd ~/app-server
sudo ./setup-server.sh ich@meinedomain.ch "ssh-ed25519 AAAA… github-deploy"
```

Für den zweiten Parameter die komplette Zeile aus `github-deploy.pub` einfügen.

Das Skript legt den Benutzer `deploy` an, erstellt `/opt/apps` und `/opt/proxy` und startet Caddy.

**Achtung:** Caddy braucht die Ports 80 und 443. Das Skript warnt, falls sie belegt sind. Läuft dort schon ein anderer Proxy (z. B. für die Streamlit-App), diesen zuerst stoppen. Die Streamlit-App kannst du danach über Caddy ausliefern (siehe `server/proxy/sites/_beispiel.caddy`).

### A4. GitHub

Im kostenlosen Plan funktionieren Organisations-Secrets nicht für private Repos. Die Secrets werden deshalb pro Repo gesetzt, automatisch mit einem Skript.

1. GitHub-Konto anlegen (persönliches Konto genügt).
2. GitHub CLI installieren (https://cli.github.com) und anmelden: `gh auth login`
3. Einmalig auf deinem Laptop die Werte ablegen (nie committen):

   ```bash
   mkdir -p ~/.config/app-deploy && chmod 700 ~/.config/app-deploy
   ssh-keyscan -H <server-ip> > ~/.config/app-deploy/known_hosts
   nano ~/.config/app-deploy/secrets.env
   chmod 600 ~/.config/app-deploy/secrets.env
   ```

   Inhalt von `secrets.env`:

   ```
   DEPLOY_HOST=<server-ip>
   DEPLOY_USER=deploy
   SMTP_HOST=mail.infomaniak.com
   SMTP_PORT=587
   SMTP_USER=apps@lokalerwirz.ch
   SMTP_PASS=<passwort ohne '-Zeichen>
   SMTP_FROM=apps@lokalerwirz.ch
   ```

   Der private Deploy-Schlüssel liegt bereits unter `~/.ssh/github-deploy` (A2). Ohne SMTP kommt kein Login-Code an (Passwort-Login schon).

4. Diese Vorlage als Repo `app-vorlage` hochladen und unter *Settings → General* **«Template repository»** aktivieren:

   ```bash
   cd app-vorlage
   git init -b main && git add . && git commit -m "Vorlage"
   git remote add origin git@github.com:<konto>/app-vorlage.git
   git push -u origin main
   ```

   Der erste Push startet den Workflow. Er schlägt fehl, weil die Repo-Variablen fehlen; das ist bei der Vorlage gewollt. Du kannst den Workflow im Vorlage-Repo unter *Actions* auch deaktivieren.

---

## Teil B – Neue App

1. **Repo erzeugen:** Im Repo `app-vorlage` auf *Use this template* klicken, Name z. B. `notizen`, privat.
2. **Secrets und Variablen setzen:** Repo klonen und im Ordner ausführen:

   ```bash
   git clone git@github.com:<konto>/notizen.git && cd notizen
   ./scripts/github-setup.sh notizen "Notizen"
   ```

   Das setzt alle Secrets sowie `APP_NAME`, `APP_TITLE` und `APP_DOMAIN` (`notizen.apps.lokalerwirz.ch`).

3. **Lokal entwickeln:**

   ```bash
   ./scripts/pb.sh superuser upsert ich@meinedomain.ch EinLangesPasswort
   ./scripts/pb.sh serve                 # Terminal 1
   cd web && npm install && npm run dev  # Terminal 2
   ```

   - App: http://localhost:5173
   - Admin-UI: http://localhost:5173/_/ (dort Testbenutzer anlegen)
   - Lokal gibt es keinen E-Mail-Versand: Passwort-Login verwenden oder im Admin-UI unter *Settings → Mail settings* SMTP eintragen.

4. **Mit KI bauen:** z. B. Claude Code im Projektordner starten. Die Datei `CLAUDE.md` erklärt der KI Aufbau und Regeln.
5. **Ausrollen:** `git push`. Der Workflow baut und deployt; nach 2–3 Minuten ist die App unter `https://<APP_DOMAIN>` online.
6. **Admin auf dem Server anlegen** (einmal pro App):

   ```bash
   ssh deploy@<server>
   docker exec -it notizen /pb/pocketbase superuser upsert ich@meinedomain.ch EinLangesPasswort --dir /pb/pb_data
   ```

   Dann unter `https://<APP_DOMAIN>/_/` anmelden und die Benutzer erfassen (Collection *users*, nur E-Mail nötig).

7. **Backups einschalten:** Admin-UI → *Settings → Backups*: automatisches Backup (z. B. täglich) und idealerweise S3-kompatiblen Speicher hinterlegen.

---

## Betrieb

| Aufgabe | Befehl (als `deploy` auf dem Server) |
|---|---|
| Logs einer App | `docker logs -f <app>` |
| App neu starten | `cd /opt/apps/<app> && docker compose restart` |
| Alle Container | `docker ps` |
| Caddy-Logs (Zertifikate) | `docker logs -f caddy` |
| App entfernen | `cd /opt/apps/<app> && docker compose down` (Daten bleiben im Volume), dann `/opt/proxy/sites/<app>.caddy` löschen und `docker exec caddy caddy reload --config /etc/caddy/Caddyfile` |

**PocketBase aktualisieren:** `ARG PB_VERSION` im `Dockerfile` erhöhen, vorher den [Changelog](https://ganigeorgiev.com/pocketbase/pocketbase/releases) lesen (vor Version 1.0 sind Breaking Changes möglich), lokal testen, pushen.

**Hinweis zur Sicherheit:** Der Benutzer `deploy` ist Mitglied der Gruppe `docker` und hat damit faktisch Root-Rechte auf dem Server. Den privaten Deploy-Schlüssel nur als GitHub-Secret ablegen.

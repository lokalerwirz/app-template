#!/usr/bin/env bash
# Setzt Secrets und Variablen für eine neue App im aktuellen GitHub-Repo.
# Voraussetzung: GitHub CLI (gh) installiert und mit «gh auth login» angemeldet.
#
#   ./scripts/github-setup.sh notizen "Notizen"
#   ./scripts/github-setup.sh notizen "Notizen" notizen.example.ch   (eigene Domain)
#
# Einmalig anzulegen (nie committen):
#   ~/.config/app-deploy/secrets.env   DEPLOY_HOST=…, DEPLOY_USER=deploy, SMTP_HOST=… usw.
#   ~/.config/app-deploy/known_hosts   Ausgabe von: ssh-keyscan -H <server-ip>
#   ~/.ssh/github-deploy               privater Deploy-Schlüssel
set -euo pipefail

BASE_DOMAIN="apps.lokalerwirz.ch"
CONF="$HOME/.config/app-deploy"
KEY="$HOME/.ssh/github-deploy"

APP_NAME="${1:?Bitte App-Namen angeben (a-z, 0-9, -)}"
APP_TITLE="${2:-$APP_NAME}"
APP_DOMAIN="${3:-$APP_NAME.$BASE_DOMAIN}"

[[ "$APP_NAME" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "App-Name nur a-z, 0-9 und -" >&2; exit 1; }
command -v gh >/dev/null || { echo "GitHub CLI fehlt: https://cli.github.com" >&2; exit 1; }
for f in "$CONF/secrets.env" "$CONF/known_hosts" "$KEY"; do
  [ -f "$f" ] || { echo "Datei fehlt: $f" >&2; exit 1; }
done

echo "Repo: $(gh repo view --json nameWithOwner -q .nameWithOwner)"

gh secret set -f "$CONF/secrets.env"
gh secret set DEPLOY_SSH_KEY < "$KEY"
gh secret set DEPLOY_KNOWN_HOSTS < "$CONF/known_hosts"

gh variable set APP_NAME --body "$APP_NAME"
gh variable set APP_TITLE --body "$APP_TITLE"
gh variable set APP_DOMAIN --body "$APP_DOMAIN"

echo
echo "Fertig. Nächster Push auf main deployt nach https://$APP_DOMAIN"

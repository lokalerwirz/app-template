#!/usr/bin/env bash
# Lokales PocketBase starten bzw. Befehle ausführen.
# Lädt beim ersten Aufruf die im Dockerfile gepinnte Version herunter.
#
#   ./scripts/pb.sh serve                                   Server starten (http://127.0.0.1:8090)
#   ./scripts/pb.sh superuser upsert ich@mail.ch Passwort   Admin anlegen
#   ./scripts/pb.sh migrate up                              Neue Migrationen anwenden
#   ./scripts/pb.sh migrate collections                     Migration aus aktuellem Schema erzeugen
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PB_VERSION="$(grep -m1 '^ARG PB_VERSION=' "$ROOT/Dockerfile" | cut -d= -f2)"

case "$(uname -s)" in
  Linux) OS=linux ;;
  Darwin) OS=darwin ;;
  MINGW* | MSYS* | CYGWIN*) OS=windows ;;
  *) echo "Betriebssystem nicht unterstützt: $(uname -s)" >&2; exit 1 ;;
esac
case "$(uname -m)" in
  x86_64 | amd64) ARCH=amd64 ;;
  arm64 | aarch64) ARCH=arm64 ;;
  *) echo "Architektur nicht unterstützt: $(uname -m)" >&2; exit 1 ;;
esac

BIN_DIR="$ROOT/.pocketbase/$PB_VERSION"
BIN="$BIN_DIR/pocketbase"
[ "$OS" = windows ] && BIN="$BIN.exe"

if [ ! -x "$BIN" ]; then
  echo "Lade PocketBase $PB_VERSION ($OS/$ARCH) …"
  mkdir -p "$BIN_DIR"
  curl -fsSL "https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_${OS}_${ARCH}.zip" -o "$BIN_DIR/pb.zip"
  unzip -o -q "$BIN_DIR/pb.zip" -d "$BIN_DIR"
  rm "$BIN_DIR/pb.zip"
  chmod +x "$BIN"
fi

CMD="${1:-serve}"
[ $# -gt 0 ] && shift

exec "$BIN" "$CMD" "$@" \
  --dir "$ROOT/pb/pb_data" \
  --hooksDir "$ROOT/pb/pb_hooks" \
  --migrationsDir "$ROOT/pb/pb_migrations"

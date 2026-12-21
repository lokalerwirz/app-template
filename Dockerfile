# --- 1. Frontend bauen -------------------------------------------------------
FROM node:22-alpine AS web
WORKDIR /web
COPY web/package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY web/ ./
RUN npm run build

# --- 2. PocketBase + Frontend ------------------------------------------------
FROM alpine:3.22

# PocketBase-Version hier pinnen (gilt auch für scripts/pb.sh).
# Neue Versionen gibt es seit v0.41 nur noch auf ganigeorgiev.com, nicht mehr auf GitHub.
ARG PB_VERSION=0.43.3
ARG TARGETARCH=amd64

RUN apk add --no-cache ca-certificates \
 && wget -q "https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip" -O /tmp/pb.zip \
 && mkdir -p /pb/pb_data \
 && unzip -q /tmp/pb.zip pocketbase -d /pb \
 && rm /tmp/pb.zip \
 && adduser -D -H -u 1000 pb

COPY pb/pb_migrations /pb/pb_migrations
COPY pb/pb_hooks /pb/pb_hooks
COPY --from=web /web/dist /pb/pb_public

RUN chown -R pb:pb /pb
USER pb
WORKDIR /pb

EXPOSE 8090
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -q -O /dev/null http://127.0.0.1:8090/api/health || exit 1

# --automigrate=false: Schemaänderungen nur lokal machen (siehe CLAUDE.md).
CMD ["/pb/pocketbase", "serve", \
     "--http=0.0.0.0:8090", \
     "--dir=/pb/pb_data", \
     "--publicDir=/pb/pb_public", \
     "--hooksDir=/pb/pb_hooks", \
     "--migrationsDir=/pb/pb_migrations", \
     "--automigrate=false"]

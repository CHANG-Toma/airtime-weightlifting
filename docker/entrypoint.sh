#!/bin/sh
set -e

if [ -z "$DATABASE_URL" ]; then
  echo "DATABASE_URL manquant." >&2
  exit 1
fi

if [ -z "$SESSION_SECRET" ] || [ "${#SESSION_SECRET}" -lt 32 ]; then
  echo "SESSION_SECRET manquant ou trop court (min. 32 caractères)." >&2
  exit 1
fi

if [ -z "$APP_URL" ]; then
  echo "APP_URL manquant." >&2
  exit 1
fi

echo "Exécution des migrations Prisma (migrate deploy)…"
i=1
while [ "$i" -le 10 ]; do
  if ./node_modules/.bin/prisma migrate deploy --schema ./prisma/schema.prisma; then
    break
  fi
  if [ "$i" -eq 10 ]; then
    echo "Échec des migrations Prisma." >&2
    exit 1
  fi
  echo "Base indisponible, nouvel essai (${i}/10)…"
  i=$((i + 1))
  sleep 2
done

echo "Démarrage de l'application…"
exec node server.js

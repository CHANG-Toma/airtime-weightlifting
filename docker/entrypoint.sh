#!/bin/sh
set -e

if [ -z "$DATABASE_URL" ]; then
  echo "DATABASE_URL manquant." >&2
  exit 1
fi

echo "Exécution des migrations Prisma (migrate deploy)…"
./node_modules/.bin/prisma migrate deploy --schema ./prisma/schema.prisma

echo "Démarrage de l'application…"
exec node server.js
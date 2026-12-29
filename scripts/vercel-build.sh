#!/bin/sh
# Vercel build: bring the database schema up to date, build, then load the starter catalogue (into an empty
# database) or its one-time additions (into a live one). The catalogue comes last so that a failed build changes
# no products, and the site still running on the previous version sees new ones only moments before it is replaced.
# Without a database (the very first import, before Neon is connected) only the build runs.
set -e
if [ -n "$DATABASE_URL" ]; then
  npx prisma migrate deploy
else
  echo "DATABASE_URL is not set: skipping migrations and seed. Connect a database, then redeploy."
fi
npx next build
if [ -n "$DATABASE_URL" ]; then
  npx tsx prisma/seed.ts --deploy
fi

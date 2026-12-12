# AirTime Weightlifting

Plateforme web (PFE) pour le club d’haltérophilie **AirTime Weightlifting** (FFHM), liée à la box CrossFit [AirTime Training](https://www.airtime-training.fr/) à Bois-d’Arcy.

Le club haltéro est géré **indépendamment** de la box CrossFit.

## Stack

- Next.js (App Router) + React + TypeScript + Tailwind CSS 4
- Prisma + PostgreSQL
- Auth démo / invitations par cookies signés (`SESSION_SECRET`)
- Hébergement prévu : VPS + Docker (app + Postgres), pas Vercel

## Email (invitations)

Configurer SMTP dans `.env` (`SMTP_HOST`, `SMTP_PORT`, `EMAIL_FROM`, …) et `APP_URL` avec l’URL publique du VPS. En local sans SMTP, le lien d’invitation s’affiche sur la fiche adhérent.
## Démarrage

```bash
cp .env.example .env
docker compose up -d
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

## Comptes démo (`/mon-espace`)

| Rôle | Email |
|------|--------|
| Adhérent | `adherent@airtime.local` |
| Coach | `coach@airtime.local` |

La connexion démo est active en développement. En production, elle reste désactivée sauf `ALLOW_DEMO_LOGIN=true`.

## Scripts

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
npm run db:studio
npm run lint
npm run typecheck
npm test
npm run build
```

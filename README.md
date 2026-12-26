# AirTime Weightlifting

Plateforme web (PFE) pour le club d’haltérophilie **AirTime Weightlifting** (FFHM), liée à la box CrossFit [AirTime Training](https://www.airtime-training.fr/) à Bois-d’Arcy.

Le club haltéro est géré **indépendamment** de la box CrossFit.

## Stack

- Next.js (App Router) + React + TypeScript + Tailwind CSS 4
- Prisma + PostgreSQL
- Auth : admin, coach et adhérent (email + mot de passe après activation), cookies signés (`SESSION_SECRET`)
- Hébergement : VPS Ubuntu + Nginx + Certbot + Docker Compose

## Démarrage local

```bash
cp .env.example .env
# Compléter DATABASE_URL dans .env (voir le commentaire dans .env.example)
docker compose up -d
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

## Comptes démo (`/mon-espace`, développement uniquement)

| Rôle | Email |
|------|--------|
| Adhérent | `adherent@airtime.local` |
| Coach | `coach@airtime.local` |

La connexion démo est active en développement. **En production, elle reste désactivée** : chacun se connecte avec email + mot de passe après avoir ouvert le lien d’activation reçu par email (ou créé via `create-coach` pour un coach).

## Production sur le VPS

### Prérequis serveur

- Docker et Docker Compose
- Nginx + Certbot en frontal (HTTPS vers `127.0.0.1:${APP_PORT}`)
- Dépôt cloné dans `/opt/airtime-weightlifting`, branche `main`
- Fichier `.env` sur le serveur (jamais commité), inspiré de `.env.example`

### Premier déploiement

```bash
cd /opt/airtime-weightlifting
cp .env.example .env
# Éditer .env : POSTGRES_PASSWORD, SESSION_SECRET, APP_URL, SMTP, APP_PORT=3003
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec app \
  node scripts/create-admin.mjs --email admin@exemple.fr --name "Prénom Nom"
# puis définir le mot de passe via le lien reçu
# Si l'admin a déjà un mot de passe : ajouter --reset pour renvoyer un lien
```

- L’application écoute sur `127.0.0.1:3003` (ou `APP_PORT`), pas sur `0.0.0.0`.
- Au démarrage, le conteneur exécute `prisma migrate deploy` puis lance Next.js. **Ne jamais lancer `prisma seed` en production.**
- Les migrations `20260316*` / `20260317*` ont été renommées en `20261226*` pour respecter l’ordre chronologique. Une base déjà migrée sous les anciens noms doit mettre à jour `_prisma_migrations` avant le prochain `migrate deploy`.
- Postgres n’est joignable que depuis le réseau Docker interne.
- Contrôle santé : `GET /api/health`.
- Domaine provisoire possible : `https://airtime.189-105-36-34.sslip.io`, puis `https://app.airtime-training.fr`.
- Le déploiement CI part de la branche `main`. Merger `dev` vers `main` avant la mise en prod.

### Mises à jour

Sur chaque push vers `main`, GitHub Actions enchaîne les tests puis se connecte en SSH au VPS, met à jour le dépôt et relance :

`docker compose -f docker-compose.prod.yml up -d --build --remove-orphans`

### Secrets GitHub Actions (dépôt)

À configurer dans *Settings → Secrets and variables → Actions* :

| Secret | Description |
|--------|-------------|
| `VPS_HOST` | Adresse IP ou nom d’hôte du VPS |
| `VPS_USER` | Utilisateur SSH (ex. `ubuntu`) |
| `VPS_SSH_KEY` | Clé privée SSH (contenu complet, sans passphrase ou avec agent côté runner) |
| `VPS_PORT` | (Optionnel) Port SSH, défaut `22` |

Le workflow `.github/workflows/deploy.yml` lance d’abord typecheck, lint, tests et build, puis le déploiement SSH.

## Email (activation et invitations)

Configurer SMTP dans `.env` (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, …) et `APP_URL` avec l’URL publique HTTPS. En local sans SMTP, les liens d’activation s’affichent dans le terminal (`create-admin`) ou dans l’espace admin après création d’un compte.

L’admin crée les comptes coach et adhérent depuis `/dashboard/admin` ; chaque personne définit son mot de passe via `/activer/…`. L’admin peut renvoyer le lien ou réinitialiser un mot de passe depuis la même page. Le coach peut aussi envoyer l’activation depuis la fiche adhérent.

## Scripts

```bash
npm run db:generate
npm run db:migrate
npm run db:seed          # développement seulement
npm run create-admin     # premier compte admin (lien d’activation par email)
# En prod Docker : docker compose -f docker-compose.prod.yml exec app node scripts/create-admin.mjs --email … --name "…"
npm run create-coach     # créer ou mettre à jour un coach avec mot de passe direct
npm run db:studio
npm run lint
npm run typecheck
npm test
npm run build
```
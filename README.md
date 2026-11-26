# AirTime Weightlifting

Plateforme web (PFE) pour le club d’haltérophilie **AirTime Weightlifting** (FFHM), liée à la box CrossFit [AirTime Training](https://www.airtime-training.fr/) à Bois-d’Arcy.

Alignée sur le rapport PFE (`Rapport-pfe-CHANG Toma.docx.pdf`, V1 · 2026-11-26) : US-01 à US-10, KPI SMART, RGPD.

## Stack

- Next.js (App Router) + React + TypeScript + Tailwind CSS 4
- Prisma + PostgreSQL
- Auth démo par cookies (en attendant Peppy)

## Démarrage

```bash
cp .env.example .env   # si besoin
docker compose up -d   # Postgres local
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

## Comptes démo (`/mon-espace`)

| Rôle | Email |
|------|--------|
| Adhérent | `adherent@airtime.local` |
| Coach | `coach@airtime.local` |
| Membre box | `box@airtime.local` |

## Couverture backlog (MoSCoW)

| US | Contenu | Où |
|----|---------|-----|
| US-01 (M) | Fiches adhérents (licence, mineur) | Coach → Adhérents |
| US-02 (M) | Saisie séance mobile | Mon suivi |
| US-03 (M) | Records + courbe 12 mois | Mon suivi |
| US-04 (M) | Tableau groupe | Coach → Groupe |
| US-05 (M) | Cotisations / santé (alerte 30 j) | Coach → Santé |
| US-06 (M) | Compètes + engagement + J-7 | Coach → Compétitions |
| US-07 (S) | Résultats 3+3 essais | Compétitions (historique) |
| US-08 (S) | Import publics pseudonymisés | Coach → Import FFHM |
| US-09 (S) | Créneaux + réservation box | Coach → Box / login box |
| US-10 (S) | Charges en % du PR | Fiche stats athlète |

## KPI SMART (§1.9)

- ≥ 80 % des haltéros avec ≥ 1 séance / semaine (cible 2027-04-30)
- ≥ 10 tests d’entrée box réussis (cible 2027-05-31)
- Erreur moyenne prédiction total ≤ 5 % (prototype heuristique pour l’instant)

Affichés sur l’accueil coach.

## Scripts

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
npm run db:studio
```

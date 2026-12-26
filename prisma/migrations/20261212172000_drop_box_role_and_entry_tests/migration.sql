-- Club indépendant de la box CrossFit : plus de rôle BOX ni de tests d'entrée.

UPDATE "User" SET role = 'ADHERENT' WHERE role = 'BOX';

DROP TABLE IF EXISTS "EntryTest";
DROP TYPE IF EXISTS "EntryTestStatus";

CREATE TYPE "Role_new" AS ENUM ('ADHERENT', 'COACH', 'PRESIDENT');
ALTER TABLE "User" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
DROP TYPE "Role";
ALTER TYPE "Role_new" RENAME TO "Role";

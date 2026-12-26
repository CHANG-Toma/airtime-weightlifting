-- Un seul rôle staff : coach.
UPDATE "User" SET role = 'COACH' WHERE role = 'PRESIDENT';

CREATE TYPE "Role_new" AS ENUM ('ADHERENT', 'COACH');
ALTER TABLE "User" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
DROP TYPE "Role";
ALTER TYPE "Role_new" RENAME TO "Role";

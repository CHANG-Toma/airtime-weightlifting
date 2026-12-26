-- AlterTable
ALTER TABLE "Competition" ADD COLUMN "liveClockStartedAt" TIMESTAMP(3),
ADD COLUMN "barFloorKg" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "CompetitionEntry" ADD COLUMN "lotNumber" INTEGER,
ADD COLUMN "progression" INTEGER NOT NULL DEFAULT 0;

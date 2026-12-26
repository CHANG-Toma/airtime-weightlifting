-- CreateEnum
CREATE TYPE "EntryTestStatus" AS ENUM ('INTERESTED', 'SCHEDULED', 'PASSED', 'FAILED');

-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'BOX';

-- AlterTable
ALTER TABLE "AthleteProfile" ADD COLUMN     "membershipPaid" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Competition" ADD COLUMN     "entryDeadline" DATE;

-- AlterTable
ALTER TABLE "CompetitionEntry" ADD COLUMN     "cleanJerk1" DOUBLE PRECISION,
ADD COLUMN     "cleanJerk2" DOUBLE PRECISION,
ADD COLUMN     "cleanJerk3" DOUBLE PRECISION,
ADD COLUMN     "resultTotal" DOUBLE PRECISION,
ADD COLUMN     "snatch1" DOUBLE PRECISION,
ADD COLUMN     "snatch2" DOUBLE PRECISION,
ADD COLUMN     "snatch3" DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "BodyWeightLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "weightKg" DOUBLE PRECISION NOT NULL,
    "loggedAt" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BodyWeightLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingSlot" (
    "id" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 8,
    "coachName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrainingSlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reservation" (
    "id" TEXT NOT NULL,
    "slotId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Reservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EntryTest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "EntryTestStatus" NOT NULL DEFAULT 'INTERESTED',
    "notes" TEXT,
    "testedAt" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EntryTest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PublicResult" (
    "id" TEXT NOT NULL,
    "externalKey" TEXT NOT NULL,
    "federation" TEXT NOT NULL,
    "meetName" TEXT NOT NULL,
    "meetDate" DATE NOT NULL,
    "athleteAlias" TEXT NOT NULL,
    "sex" TEXT,
    "weightClass" TEXT,
    "snatchKg" DOUBLE PRECISION,
    "cleanJerkKg" DOUBLE PRECISION,
    "totalKg" DOUBLE PRECISION,
    "clubMatchedId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PublicResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BodyWeightLog_userId_loggedAt_idx" ON "BodyWeightLog"("userId", "loggedAt");

-- CreateIndex
CREATE INDEX "Reservation_userId_idx" ON "Reservation"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Reservation_slotId_userId_key" ON "Reservation"("slotId", "userId");

-- CreateIndex
CREATE INDEX "EntryTest_userId_idx" ON "EntryTest"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PublicResult_externalKey_key" ON "PublicResult"("externalKey");

-- CreateIndex
CREATE INDEX "PublicResult_meetDate_idx" ON "PublicResult"("meetDate");

-- CreateIndex
CREATE INDEX "PublicResult_federation_idx" ON "PublicResult"("federation");

-- CreateIndex
CREATE INDEX "PublicResult_clubMatchedId_idx" ON "PublicResult"("clubMatchedId");

-- AddForeignKey
ALTER TABLE "BodyWeightLog" ADD CONSTRAINT "BodyWeightLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "TrainingSlot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntryTest" ADD CONSTRAINT "EntryTest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

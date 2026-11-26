-- AlterTable
ALTER TABLE "TrainingSlot" ADD COLUMN     "notes" TEXT,
ADD COLUMN     "openToBox" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "title" TEXT NOT NULL DEFAULT 'Séance haltéro';

-- CreateIndex
CREATE INDEX "TrainingSlot_startsAt_idx" ON "TrainingSlot"("startsAt");

-- AlterTable
ALTER TABLE "Competition" ADD COLUMN "liveEntryId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Competition_liveEntryId_key" ON "Competition"("liveEntryId");

-- AddForeignKey
ALTER TABLE "Competition" ADD CONSTRAINT "Competition_liveEntryId_fkey" FOREIGN KEY ("liveEntryId") REFERENCES "CompetitionEntry"("id") ON DELETE SET NULL ON UPDATE CASCADE;

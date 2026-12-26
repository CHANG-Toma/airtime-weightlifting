-- CreateTable
CREATE TABLE "CompetitionJudgeVote" (
    "id" TEXT NOT NULL,
    "competitionId" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "lift" TEXT NOT NULL,
    "attempt" INTEGER NOT NULL,
    "judgeIndex" INTEGER NOT NULL,
    "success" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompetitionJudgeVote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CompetitionJudgeVote_competitionId_entryId_idx" ON "CompetitionJudgeVote"("competitionId", "entryId");

-- CreateIndex
CREATE UNIQUE INDEX "CompetitionJudgeVote_entryId_lift_attempt_judgeIndex_key" ON "CompetitionJudgeVote"("entryId", "lift", "attempt", "judgeIndex");

-- AddForeignKey
ALTER TABLE "CompetitionJudgeVote" ADD CONSTRAINT "CompetitionJudgeVote_competitionId_fkey" FOREIGN KEY ("competitionId") REFERENCES "Competition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompetitionJudgeVote" ADD CONSTRAINT "CompetitionJudgeVote_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "CompetitionEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

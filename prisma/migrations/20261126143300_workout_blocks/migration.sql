-- AlterTable
ALTER TABLE "TrainingSession" ADD COLUMN "slotId" TEXT;

-- AlterTable
ALTER TABLE "SessionSet" ADD COLUMN "workoutBlockId" TEXT;

-- CreateTable
CREATE TABLE "WorkoutBlock" (
    "id" TEXT NOT NULL,
    "slotId" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "exercise" "Exercise" NOT NULL,
    "pctOfMax" DOUBLE PRECISION NOT NULL,
    "sets" INTEGER NOT NULL DEFAULT 3,
    "reps" INTEGER NOT NULL DEFAULT 2,
    "coachingTip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkoutBlock_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "WorkoutBlock_slotId_order_idx" ON "WorkoutBlock"("slotId", "order");

-- CreateIndex
CREATE INDEX "TrainingSession_slotId_idx" ON "TrainingSession"("slotId");

-- CreateIndex
CREATE UNIQUE INDEX "TrainingSession_userId_slotId_key" ON "TrainingSession"("userId", "slotId");

-- CreateIndex
CREATE INDEX "SessionSet_workoutBlockId_idx" ON "SessionSet"("workoutBlockId");

-- CreateIndex
CREATE UNIQUE INDEX "SessionSet_sessionId_workoutBlockId_key" ON "SessionSet"("sessionId", "workoutBlockId");

-- AddForeignKey
ALTER TABLE "TrainingSession" ADD CONSTRAINT "TrainingSession_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "TrainingSlot"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionSet" ADD CONSTRAINT "SessionSet_workoutBlockId_fkey" FOREIGN KEY ("workoutBlockId") REFERENCES "WorkoutBlock"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkoutBlock" ADD CONSTRAINT "WorkoutBlock_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "TrainingSlot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

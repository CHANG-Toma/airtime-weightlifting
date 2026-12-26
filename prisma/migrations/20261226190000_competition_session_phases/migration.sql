-- Phases de séance : pause 10 min + clé de phase (reset rising bar).
ALTER TABLE "Competition" ADD COLUMN "sessionPauseEndsAt" TIMESTAMP(3);
ALTER TABLE "Competition" ADD COLUMN "sessionPhaseKey" TEXT;

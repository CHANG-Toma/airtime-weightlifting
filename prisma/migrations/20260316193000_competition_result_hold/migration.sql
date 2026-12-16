-- Maintien affichage résultat juges (TV) avant libération du plateau.
ALTER TABLE "Competition" ADD COLUMN "resultHoldUntil" TIMESTAMP(3);
ALTER TABLE "Competition" ADD COLUMN "resultHoldLift" TEXT;
ALTER TABLE "Competition" ADD COLUMN "resultHoldAttempt" INTEGER;
ALTER TABLE "Competition" ADD COLUMN "resultHoldSuccess" BOOLEAN;
ALTER TABLE "Competition" ADD COLUMN "resultHoldWeight" DOUBLE PRECISION;

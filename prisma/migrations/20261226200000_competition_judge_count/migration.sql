-- Nombre de juges en plateau (2 ou 3, défaut 3).
ALTER TABLE "Competition" ADD COLUMN "judgeCount" INTEGER NOT NULL DEFAULT 3;
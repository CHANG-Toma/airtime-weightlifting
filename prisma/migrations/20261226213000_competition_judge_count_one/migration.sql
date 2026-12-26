-- Autorise 1, 2 ou 3 juges en plateau (défaut 3).
ALTER TABLE "Competition" ADD CONSTRAINT "Competition_judgeCount_check" CHECK ("judgeCount" IN (1, 2, 3));
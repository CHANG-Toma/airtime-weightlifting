-- Club haltéro indépendant de la box : plus de quota ni d'ouverture box.
ALTER TABLE "TrainingSlot" DROP COLUMN IF EXISTS "capacity";
ALTER TABLE "TrainingSlot" DROP COLUMN IF EXISTS "openToBox";

-- AlterTable
ALTER TABLE "EstimateService" ADD COLUMN IF NOT EXISTS "model_id" TEXT;

-- AddForeignKey (idempotent: add only if constraint doesn't exist)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'EstimateService_model_id_fkey'
  ) THEN
    ALTER TABLE "EstimateService" ADD CONSTRAINT "EstimateService_model_id_fkey" FOREIGN KEY ("model_id") REFERENCES "Model"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;


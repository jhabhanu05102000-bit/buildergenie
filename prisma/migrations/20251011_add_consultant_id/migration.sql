-- AlterTable
-- Add consultant_id column to Estimate table (nullable)
ALTER TABLE "Estimate" ADD COLUMN IF NOT EXISTS "consultant_id" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Estimate_consultant_id_idx" ON "Estimate"("consultant_id");

-- AddForeignKey
-- Add foreign key constraint only if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'Estimate_consultant_id_fkey'
    ) THEN
        ALTER TABLE "Estimate" ADD CONSTRAINT "Estimate_consultant_id_fkey" 
        FOREIGN KEY ("consultant_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;


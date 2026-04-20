-- AlterTable
ALTER TABLE "AddonProduct" ADD COLUMN IF NOT EXISTS "labour_cost" DECIMAL(10,2);
ALTER TABLE "AddonProduct" ADD COLUMN IF NOT EXISTS "building_material" DECIMAL(10,2);
ALTER TABLE "AddonProduct" ADD COLUMN IF NOT EXISTS "fixed_cost" DECIMAL(10,2);
ALTER TABLE "AddonProduct" ADD COLUMN IF NOT EXISTS "profit_margin" DECIMAL(5,2);
ALTER TABLE "AddonProduct" ADD COLUMN IF NOT EXISTS "discount" DECIMAL(5,2);
ALTER TABLE "AddonProduct" ADD COLUMN IF NOT EXISTS "shipping_cost" DECIMAL(10,2);


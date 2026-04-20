/*
  Warnings:

  - The primary key for the `AddonProduct` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `addon_id` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `category_id` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `created_at` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `image_file_name` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `image_file_size` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `image_file_type` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `image_key` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `image_url` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `subcategory_id` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `AddonProduct` table. All the data in the column will be lost.
  - The `id` column on the `AddonProduct` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to alter the column `price` on the `AddonProduct` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `DoublePrecision`.
  - You are about to drop the `AddonSubcategory` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[categoryId,addonId,name]` on the table `AddonProduct` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `addonId` to the `AddonProduct` table without a default value. This is not possible if the table is not empty.
  - Added the required column `categoryId` to the `AddonProduct` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `AddonProduct` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "AddonProduct" DROP CONSTRAINT "AddonProduct_addon_id_fkey";

-- DropForeignKey
ALTER TABLE "AddonProduct" DROP CONSTRAINT "AddonProduct_category_id_fkey";

-- DropForeignKey
ALTER TABLE "AddonProduct" DROP CONSTRAINT "AddonProduct_subcategory_id_fkey";

-- DropForeignKey
ALTER TABLE "AddonSubcategory" DROP CONSTRAINT "AddonSubcategory_addon_id_fkey";

-- DropIndex
DROP INDEX "AddonProduct_category_id_addon_id_subcategory_id_name_key";

-- AlterTable
ALTER TABLE "AddonProduct" DROP CONSTRAINT "AddonProduct_pkey",
DROP COLUMN "addon_id",
DROP COLUMN "category_id",
DROP COLUMN "created_at",
DROP COLUMN "image_file_name",
DROP COLUMN "image_file_size",
DROP COLUMN "image_file_type",
DROP COLUMN "image_key",
DROP COLUMN "image_url",
DROP COLUMN "subcategory_id",
DROP COLUMN "updated_at",
ADD COLUMN     "addonId" TEXT NOT NULL,
ADD COLUMN     "categoryId" TEXT NOT NULL,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "imageFileName" TEXT,
ADD COLUMN     "imageFileSize" INTEGER,
ADD COLUMN     "imageFileType" TEXT,
ADD COLUMN     "imageKey" TEXT,
ADD COLUMN     "imageUrl" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ALTER COLUMN "price" SET DATA TYPE DOUBLE PRECISION,
ADD CONSTRAINT "AddonProduct_pkey" PRIMARY KEY ("id");

-- DropTable
DROP TABLE "AddonSubcategory";

-- CreateIndex
CREATE UNIQUE INDEX "AddonProduct_categoryId_addonId_name_key" ON "AddonProduct"("categoryId", "addonId", "name");

-- AddForeignKey
ALTER TABLE "AddonProduct" ADD CONSTRAINT "AddonProduct_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AddonProduct" ADD CONSTRAINT "AddonProduct_addonId_fkey" FOREIGN KEY ("addonId") REFERENCES "Addon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

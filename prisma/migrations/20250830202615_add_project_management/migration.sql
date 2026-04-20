/*
  Warnings:

  - The values [PER_SQFT] on the enum `PriceType` will be removed. If these variants are still used in the database, this will fail.
  - The values [SUPER_ADMIN] on the enum `UserType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `image_file_name` on the `Addon` table. All the data in the column will be lost.
  - You are about to drop the column `image_file_size` on the `Addon` table. All the data in the column will be lost.
  - You are about to drop the column `image_file_type` on the `Addon` table. All the data in the column will be lost.
  - You are about to drop the column `image_key` on the `Addon` table. All the data in the column will be lost.
  - The primary key for the `AddonProduct` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `addonId` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `categoryId` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `imageFileName` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `imageFileSize` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `imageFileType` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `imageKey` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `imageUrl` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `AddonProduct` table. All the data in the column will be lost.
  - You are about to alter the column `price` on the `AddonProduct` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(10,2)`.
  - You are about to drop the column `status` on the `FAQ` table. All the data in the column will be lost.
  - You are about to drop the column `categoryId` on the `Model` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `Model` table. All the data in the column will be lost.
  - You are about to drop the column `subcategoryId` on the `Model` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Model` table. All the data in the column will be lost.
  - You are about to drop the column `modelId` on the `ModelProduct` table. All the data in the column will be lost.
  - You are about to drop the column `productId` on the `ModelProduct` table. All the data in the column will be lost.
  - You are about to drop the column `feature` on the `ProductFeature` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `ProductFeature` table. All the data in the column will be lost.
  - You are about to drop the column `key` on the `ProductSpecification` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `ProductSpecification` table. All the data in the column will be lost.
  - The primary key for the `RelatedProduct` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `related_product_id` on the `RelatedProduct` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `RelatedProduct` table. All the data in the column will be lost.
  - You are about to drop the column `is_verified` on the `Review` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Review` table. All the data in the column will be lost.
  - You are about to drop the column `businessName` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the `Booking` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Customer` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Provider` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ProviderService` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Service` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[model_id,product_id]` on the table `ModelProduct` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[product_id,related_to_id]` on the table `RelatedProduct` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[user_id]` on the table `Vendor` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `addon_id` to the `AddonProduct` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `AddonProduct` table without a default value. This is not possible if the table is not empty.
  - Added the required column `category_id` to the `Model` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subcategory_id` to the `Model` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `Model` table without a default value. This is not possible if the table is not empty.
  - Added the required column `model_id` to the `ModelProduct` table without a default value. This is not possible if the table is not empty.
  - Added the required column `product_id` to the `ModelProduct` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `ProductFeature` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `ProductSpecification` table without a default value. This is not possible if the table is not empty.
  - The required column `id` was added to the `RelatedProduct` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.
  - Added the required column `related_to_id` to the `RelatedProduct` table without a default value. This is not possible if the table is not empty.
  - Added the required column `company_name` to the `Vendor` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `Vendor` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `Vendor` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "EstimateStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('PENDING_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "MilestoneStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'DELAYED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('RAZORPAY', 'CASH', 'BANK_TRANSFER', 'CHEQUE');

-- CreateEnum
CREATE TYPE "UpdateType" AS ENUM ('PROGRESS_UPDATE', 'SITE_VISIT', 'MATERIAL_DELIVERY', 'WORK_COMPLETION', 'ISSUE_REPORT', 'GENERAL_UPDATE');

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('IMAGE', 'VIDEO', 'DOCUMENT', 'AUDIO');

-- CreateEnum
CREATE TYPE "MessageType" AS ENUM ('TEXT', 'IMAGE', 'VIDEO', 'DOCUMENT', 'AUDIO');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('CONTRACT', 'DRAWING', 'PHOTO', 'INVOICE', 'RECEIPT', 'PERMIT', 'OTHER');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('PROJECT_UPDATE', 'MILESTONE_DUE', 'PAYMENT_DUE', 'MESSAGE_RECEIVED', 'SITE_VISIT_SCHEDULED', 'QUOTATION_UPDATED', 'GENERAL');

-- AlterEnum
BEGIN;
CREATE TYPE "PriceType_new" AS ENUM ('PER_UNIT', 'PER_SQ_FT', 'PER_SQ_YARD', 'PER_METER', 'FIXED');
ALTER TABLE "Product" ALTER COLUMN "price_type" DROP DEFAULT;
ALTER TABLE "Product" ALTER COLUMN "price_type" TYPE "PriceType_new" USING ("price_type"::text::"PriceType_new");
ALTER TYPE "PriceType" RENAME TO "PriceType_old";
ALTER TYPE "PriceType_new" RENAME TO "PriceType";
DROP TYPE "PriceType_old";
ALTER TABLE "Product" ALTER COLUMN "price_type" SET DEFAULT 'PER_UNIT';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "UserType_new" AS ENUM ('ADMIN', 'CONSULTANT', 'CONTRACTOR', 'CUSTOMER', 'VENDOR');
ALTER TABLE "User" ALTER COLUMN "userType" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "userType" TYPE "UserType_new" USING ("userType"::text::"UserType_new");
ALTER TYPE "UserType" RENAME TO "UserType_old";
ALTER TYPE "UserType_new" RENAME TO "UserType";
DROP TYPE "UserType_old";
ALTER TABLE "User" ALTER COLUMN "userType" SET DEFAULT 'CUSTOMER';
COMMIT;

-- DropForeignKey
ALTER TABLE "AddonProduct" DROP CONSTRAINT "AddonProduct_addonId_fkey";

-- DropForeignKey
ALTER TABLE "AddonProduct" DROP CONSTRAINT "AddonProduct_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "Booking" DROP CONSTRAINT "Booking_customer_id_fkey";

-- DropForeignKey
ALTER TABLE "Booking" DROP CONSTRAINT "Booking_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "Booking" DROP CONSTRAINT "Booking_service_id_fkey";

-- DropForeignKey
ALTER TABLE "Model" DROP CONSTRAINT "Model_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "Model" DROP CONSTRAINT "Model_subcategoryId_fkey";

-- DropForeignKey
ALTER TABLE "ModelProduct" DROP CONSTRAINT "ModelProduct_modelId_fkey";

-- DropForeignKey
ALTER TABLE "ModelProduct" DROP CONSTRAINT "ModelProduct_productId_fkey";

-- DropForeignKey
ALTER TABLE "ProviderService" DROP CONSTRAINT "ProviderService_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "ProviderService" DROP CONSTRAINT "ProviderService_service_id_fkey";

-- DropForeignKey
ALTER TABLE "RelatedProduct" DROP CONSTRAINT "RelatedProduct_related_product_id_fkey";

-- DropForeignKey
ALTER TABLE "Review" DROP CONSTRAINT "Review_user_id_fkey";

-- DropForeignKey
ALTER TABLE "Vendor" DROP CONSTRAINT "Vendor_userId_fkey";

-- DropIndex
DROP INDEX "AddonProduct_categoryId_addonId_name_key";

-- DropIndex
DROP INDEX "ModelProduct_modelId_productId_key";

-- DropIndex
DROP INDEX "ProductSpecification_product_id_key_key";

-- DropIndex
DROP INDEX "Vendor_userId_key";

-- AlterTable
ALTER TABLE "Addon" DROP COLUMN "image_file_name",
DROP COLUMN "image_file_size",
DROP COLUMN "image_file_type",
DROP COLUMN "image_key",
ALTER COLUMN "description" DROP NOT NULL;

-- AlterTable
ALTER TABLE "AddonProduct" DROP CONSTRAINT "AddonProduct_pkey",
DROP COLUMN "addonId",
DROP COLUMN "categoryId",
DROP COLUMN "createdAt",
DROP COLUMN "imageFileName",
DROP COLUMN "imageFileSize",
DROP COLUMN "imageFileType",
DROP COLUMN "imageKey",
DROP COLUMN "imageUrl",
DROP COLUMN "updatedAt",
ADD COLUMN     "addon_id" TEXT NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "image_url" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "description" DROP NOT NULL,
ALTER COLUMN "price" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "AddonProduct_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "AddonProduct_id_seq";

-- AlterTable
ALTER TABLE "FAQ" DROP COLUMN "status";

-- AlterTable
ALTER TABLE "Model" DROP COLUMN "categoryId",
DROP COLUMN "createdAt",
DROP COLUMN "subcategoryId",
DROP COLUMN "updatedAt",
ADD COLUMN     "category_id" TEXT NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "status" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "subcategory_id" TEXT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "ModelProduct" DROP COLUMN "modelId",
DROP COLUMN "productId",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "model_id" TEXT NOT NULL,
ADD COLUMN     "product_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Product" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ProductFeature" DROP COLUMN "feature",
DROP COLUMN "status",
ADD COLUMN     "description" TEXT,
ADD COLUMN     "name" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "ProductSpecification" DROP COLUMN "key",
DROP COLUMN "status",
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "unit" TEXT;

-- AlterTable
ALTER TABLE "RelatedProduct" DROP CONSTRAINT "RelatedProduct_pkey",
DROP COLUMN "related_product_id",
DROP COLUMN "status",
ADD COLUMN     "id" TEXT NOT NULL,
ADD COLUMN     "related_to_id" TEXT NOT NULL,
ADD CONSTRAINT "RelatedProduct_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Review" DROP COLUMN "is_verified",
DROP COLUMN "status";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "address" TEXT,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "pincode" TEXT,
ADD COLUMN     "profile_image" TEXT,
ADD COLUMN     "state" TEXT;

-- AlterTable
ALTER TABLE "Vendor" DROP COLUMN "businessName",
DROP COLUMN "createdAt",
DROP COLUMN "updatedAt",
DROP COLUMN "userId",
ADD COLUMN     "address" TEXT,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "company_name" TEXT NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "gst_number" TEXT,
ADD COLUMN     "pan_number" TEXT,
ADD COLUMN     "pincode" TEXT,
ADD COLUMN     "state" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "user_id" TEXT NOT NULL,
ADD COLUMN     "website" TEXT;

-- DropTable
DROP TABLE "Booking";

-- DropTable
DROP TABLE "Customer";

-- DropTable
DROP TABLE "Provider";

-- DropTable
DROP TABLE "ProviderService";

-- DropTable
DROP TABLE "Service";

-- CreateTable
CREATE TABLE "Property" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "total_area" DECIMAL(10,2) NOT NULL,
    "area_unit" TEXT NOT NULL DEFAULT 'sqft',
    "bhk_count" INTEGER NOT NULL,
    "property_type" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Property_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Estimate" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "estimate_number" TEXT NOT NULL,
    "status" "EstimateStatus" NOT NULL DEFAULT 'DRAFT',
    "total_amount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "valid_until" TIMESTAMP(3),
    "notes" TEXT,
    "is_converted_to_project" BOOLEAN NOT NULL DEFAULT false,
    "converted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Estimate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Room" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "room_key" TEXT NOT NULL,
    "room_name" TEXT NOT NULL,
    "room_type" TEXT NOT NULL,
    "room_order" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Room_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EstimateCategory" (
    "id" TEXT NOT NULL,
    "estimate_id" TEXT NOT NULL,
    "category_id" TEXT NOT NULL,
    "category_name" TEXT NOT NULL,
    "total_area" DECIMAL(10,2),
    "area_unit" TEXT NOT NULL DEFAULT 'sqft',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EstimateCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EstimateService" (
    "id" TEXT NOT NULL,
    "estimate_category_id" TEXT NOT NULL,
    "room_id" TEXT NOT NULL,
    "subcategory_id" TEXT NOT NULL,
    "subcategory_name" TEXT NOT NULL,
    "product_id" TEXT,
    "product_name" TEXT NOT NULL,
    "product_description" TEXT,
    "product_image_url" TEXT,
    "size_id" TEXT,
    "size_name" TEXT,
    "width" DECIMAL(8,2),
    "height" DECIMAL(8,2),
    "thickness" DECIMAL(5,2),
    "area" DECIMAL(10,2) NOT NULL,
    "area_unit" TEXT NOT NULL DEFAULT 'sqft',
    "unit_price" DECIMAL(10,2) NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "total_price" DECIMAL(12,2) NOT NULL,
    "custom_notes" TEXT,
    "contractor_updated" BOOLEAN NOT NULL DEFAULT false,
    "contractor_notes" TEXT,
    "updated_dimensions" JSONB,
    "updated_products" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EstimateService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EstimateConfiguration" (
    "id" TEXT NOT NULL,
    "estimate_id" TEXT NOT NULL,
    "room_id" TEXT NOT NULL,
    "category_id" TEXT NOT NULL,
    "wardrobe_length_type" TEXT,
    "tv_unit_length_type" TEXT,
    "kitchen_type" TEXT,
    "wall_surface" TEXT,
    "door_count" INTEGER DEFAULT 1,
    "bathroom_area" DECIMAL(10,2),
    "bathroom_area_unit" TEXT DEFAULT 'sqft',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EstimateConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EstimateAddon" (
    "id" TEXT NOT NULL,
    "estimate_service_id" TEXT NOT NULL,
    "addon_id" TEXT NOT NULL,
    "addon_name" TEXT NOT NULL,
    "addon_product_id" TEXT,
    "addon_product_name" TEXT NOT NULL,
    "unit_price" DECIMAL(10,2) NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "total_price" DECIMAL(12,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EstimateAddon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EstimateAttachment" (
    "id" TEXT NOT NULL,
    "estimate_id" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,
    "file_url" TEXT NOT NULL,
    "file_type" TEXT,
    "fileSize" INTEGER,
    "uploaded_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EstimateAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EstimateComment" (
    "id" TEXT NOT NULL,
    "estimate_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "is_internal" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EstimateComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EstimateVersion" (
    "id" TEXT NOT NULL,
    "estimate_id" TEXT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "changes_summary" TEXT,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EstimateVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "estimate_id" TEXT NOT NULL,
    "project_number" TEXT NOT NULL,
    "status" "ProjectStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "title" TEXT NOT NULL,
    "description" TEXT,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "actual_start_date" TIMESTAMP(3),
    "actual_end_date" TIMESTAMP(3),
    "consultant_id" TEXT,
    "contractor_id" TEXT,
    "admin_id" TEXT NOT NULL,
    "total_amount" DECIMAL(12,2) NOT NULL,
    "advance_amount" DECIMAL(12,2),
    "advance_paid" BOOLEAN NOT NULL DEFAULT false,
    "advance_paid_at" TIMESTAMP(3),
    "advance_payment_method" "PaymentMethod",
    "site_visit_done" BOOLEAN NOT NULL DEFAULT false,
    "site_visit_date" TIMESTAMP(3),
    "site_visit_notes" TEXT,
    "final_quotation_amount" DECIMAL(12,2),
    "quotation_approved" BOOLEAN NOT NULL DEFAULT false,
    "quotation_approved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectMilestone" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "due_date" TIMESTAMP(3) NOT NULL,
    "completed_at" TIMESTAMP(3),
    "status" "MilestoneStatus" NOT NULL DEFAULT 'PENDING',
    "order" INTEGER NOT NULL,
    "amount" DECIMAL(10,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectMilestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectPayment" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "milestone_id" TEXT,
    "amount" DECIMAL(10,2) NOT NULL,
    "paymentMethod" "PaymentMethod" NOT NULL,
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "payment_date" TIMESTAMP(3),
    "razorpay_order_id" TEXT,
    "razorpay_payment_id" TEXT,
    "receipt_number" TEXT NOT NULL,
    "receipt_pdf_url" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectUpdate" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "updateType" "UpdateType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "progress" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectUpdateMedia" (
    "id" TEXT NOT NULL,
    "project_update_id" TEXT NOT NULL,
    "mediaType" "MediaType" NOT NULL,
    "media_url" TEXT NOT NULL,
    "media_key" TEXT,
    "file_name" TEXT,
    "fileSize" INTEGER,
    "thumbnail_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectUpdateMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectChatMessage" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "messageType" "MessageType" NOT NULL DEFAULT 'TEXT',
    "media_url" TEXT,
    "media_key" TEXT,
    "file_name" TEXT,
    "fileSize" INTEGER,
    "reply_to_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectChatMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectDocument" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "documentType" "DocumentType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "file_url" TEXT NOT NULL,
    "file_key" TEXT,
    "fileName" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "fileType" TEXT NOT NULL,
    "is_public" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "read_at" TIMESTAMP(3),
    "data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Property_user_id_idx" ON "Property"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "Estimate_estimate_number_key" ON "Estimate"("estimate_number");

-- CreateIndex
CREATE INDEX "Estimate_property_id_idx" ON "Estimate"("property_id");

-- CreateIndex
CREATE INDEX "Estimate_user_id_idx" ON "Estimate"("user_id");

-- CreateIndex
CREATE INDEX "Estimate_status_idx" ON "Estimate"("status");

-- CreateIndex
CREATE INDEX "Estimate_is_converted_to_project_idx" ON "Estimate"("is_converted_to_project");

-- CreateIndex
CREATE INDEX "Room_property_id_idx" ON "Room"("property_id");

-- CreateIndex
CREATE INDEX "Room_room_key_idx" ON "Room"("room_key");

-- CreateIndex
CREATE INDEX "EstimateCategory_estimate_id_idx" ON "EstimateCategory"("estimate_id");

-- CreateIndex
CREATE INDEX "EstimateCategory_category_id_idx" ON "EstimateCategory"("category_id");

-- CreateIndex
CREATE INDEX "EstimateService_estimate_category_id_idx" ON "EstimateService"("estimate_category_id");

-- CreateIndex
CREATE INDEX "EstimateService_room_id_idx" ON "EstimateService"("room_id");

-- CreateIndex
CREATE INDEX "EstimateService_subcategory_id_idx" ON "EstimateService"("subcategory_id");

-- CreateIndex
CREATE INDEX "EstimateService_product_id_idx" ON "EstimateService"("product_id");

-- CreateIndex
CREATE INDEX "EstimateService_contractor_updated_idx" ON "EstimateService"("contractor_updated");

-- CreateIndex
CREATE INDEX "EstimateConfiguration_estimate_id_idx" ON "EstimateConfiguration"("estimate_id");

-- CreateIndex
CREATE INDEX "EstimateConfiguration_room_id_idx" ON "EstimateConfiguration"("room_id");

-- CreateIndex
CREATE INDEX "EstimateConfiguration_category_id_idx" ON "EstimateConfiguration"("category_id");

-- CreateIndex
CREATE INDEX "EstimateAddon_estimate_service_id_idx" ON "EstimateAddon"("estimate_service_id");

-- CreateIndex
CREATE INDEX "EstimateAddon_addon_id_idx" ON "EstimateAddon"("addon_id");

-- CreateIndex
CREATE INDEX "EstimateAddon_addon_product_id_idx" ON "EstimateAddon"("addon_product_id");

-- CreateIndex
CREATE INDEX "EstimateAttachment_estimate_id_idx" ON "EstimateAttachment"("estimate_id");

-- CreateIndex
CREATE INDEX "EstimateAttachment_uploaded_by_idx" ON "EstimateAttachment"("uploaded_by");

-- CreateIndex
CREATE INDEX "EstimateComment_estimate_id_idx" ON "EstimateComment"("estimate_id");

-- CreateIndex
CREATE INDEX "EstimateComment_user_id_idx" ON "EstimateComment"("user_id");

-- CreateIndex
CREATE INDEX "EstimateVersion_estimate_id_idx" ON "EstimateVersion"("estimate_id");

-- CreateIndex
CREATE INDEX "EstimateVersion_created_by_idx" ON "EstimateVersion"("created_by");

-- CreateIndex
CREATE UNIQUE INDEX "Project_estimate_id_key" ON "Project"("estimate_id");

-- CreateIndex
CREATE UNIQUE INDEX "Project_project_number_key" ON "Project"("project_number");

-- CreateIndex
CREATE INDEX "Project_consultant_id_idx" ON "Project"("consultant_id");

-- CreateIndex
CREATE INDEX "Project_contractor_id_idx" ON "Project"("contractor_id");

-- CreateIndex
CREATE INDEX "Project_admin_id_idx" ON "Project"("admin_id");

-- CreateIndex
CREATE INDEX "Project_status_idx" ON "Project"("status");

-- CreateIndex
CREATE INDEX "ProjectMilestone_project_id_idx" ON "ProjectMilestone"("project_id");

-- CreateIndex
CREATE INDEX "ProjectMilestone_status_idx" ON "ProjectMilestone"("status");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectPayment_receipt_number_key" ON "ProjectPayment"("receipt_number");

-- CreateIndex
CREATE INDEX "ProjectPayment_project_id_idx" ON "ProjectPayment"("project_id");

-- CreateIndex
CREATE INDEX "ProjectPayment_milestone_id_idx" ON "ProjectPayment"("milestone_id");

-- CreateIndex
CREATE INDEX "ProjectPayment_paymentStatus_idx" ON "ProjectPayment"("paymentStatus");

-- CreateIndex
CREATE INDEX "ProjectUpdate_project_id_idx" ON "ProjectUpdate"("project_id");

-- CreateIndex
CREATE INDEX "ProjectUpdate_user_id_idx" ON "ProjectUpdate"("user_id");

-- CreateIndex
CREATE INDEX "ProjectUpdate_updateType_idx" ON "ProjectUpdate"("updateType");

-- CreateIndex
CREATE INDEX "ProjectUpdateMedia_project_update_id_idx" ON "ProjectUpdateMedia"("project_update_id");

-- CreateIndex
CREATE INDEX "ProjectChatMessage_project_id_idx" ON "ProjectChatMessage"("project_id");

-- CreateIndex
CREATE INDEX "ProjectChatMessage_user_id_idx" ON "ProjectChatMessage"("user_id");

-- CreateIndex
CREATE INDEX "ProjectChatMessage_reply_to_id_idx" ON "ProjectChatMessage"("reply_to_id");

-- CreateIndex
CREATE INDEX "ProjectDocument_project_id_idx" ON "ProjectDocument"("project_id");

-- CreateIndex
CREATE INDEX "ProjectDocument_user_id_idx" ON "ProjectDocument"("user_id");

-- CreateIndex
CREATE INDEX "ProjectDocument_documentType_idx" ON "ProjectDocument"("documentType");

-- CreateIndex
CREATE INDEX "Notification_user_id_idx" ON "Notification"("user_id");

-- CreateIndex
CREATE INDEX "Notification_is_read_idx" ON "Notification"("is_read");

-- CreateIndex
CREATE INDEX "Notification_type_idx" ON "Notification"("type");

-- CreateIndex
CREATE UNIQUE INDEX "ModelProduct_model_id_product_id_key" ON "ModelProduct"("model_id", "product_id");

-- CreateIndex
CREATE UNIQUE INDEX "RelatedProduct_product_id_related_to_id_key" ON "RelatedProduct"("product_id", "related_to_id");

-- CreateIndex
CREATE INDEX "User_userType_idx" ON "User"("userType");

-- CreateIndex
CREATE UNIQUE INDEX "Vendor_user_id_key" ON "Vendor"("user_id");

-- AddForeignKey
ALTER TABLE "AddonProduct" ADD CONSTRAINT "AddonProduct_addon_id_fkey" FOREIGN KEY ("addon_id") REFERENCES "Addon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Model" ADD CONSTRAINT "Model_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Model" ADD CONSTRAINT "Model_subcategory_id_fkey" FOREIGN KEY ("subcategory_id") REFERENCES "Subcategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelProduct" ADD CONSTRAINT "ModelProduct_model_id_fkey" FOREIGN KEY ("model_id") REFERENCES "Model"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelProduct" ADD CONSTRAINT "ModelProduct_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelatedProduct" ADD CONSTRAINT "RelatedProduct_related_to_id_fkey" FOREIGN KEY ("related_to_id") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vendor" ADD CONSTRAINT "Vendor_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Property" ADD CONSTRAINT "Property_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Estimate" ADD CONSTRAINT "Estimate_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Estimate" ADD CONSTRAINT "Estimate_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Room" ADD CONSTRAINT "Room_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateCategory" ADD CONSTRAINT "EstimateCategory_estimate_id_fkey" FOREIGN KEY ("estimate_id") REFERENCES "Estimate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateCategory" ADD CONSTRAINT "EstimateCategory_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateService" ADD CONSTRAINT "EstimateService_estimate_category_id_fkey" FOREIGN KEY ("estimate_category_id") REFERENCES "EstimateCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateService" ADD CONSTRAINT "EstimateService_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "Room"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateService" ADD CONSTRAINT "EstimateService_subcategory_id_fkey" FOREIGN KEY ("subcategory_id") REFERENCES "Subcategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateService" ADD CONSTRAINT "EstimateService_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateConfiguration" ADD CONSTRAINT "EstimateConfiguration_estimate_id_fkey" FOREIGN KEY ("estimate_id") REFERENCES "Estimate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateConfiguration" ADD CONSTRAINT "EstimateConfiguration_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "Room"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateConfiguration" ADD CONSTRAINT "EstimateConfiguration_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateAddon" ADD CONSTRAINT "EstimateAddon_estimate_service_id_fkey" FOREIGN KEY ("estimate_service_id") REFERENCES "EstimateService"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateAddon" ADD CONSTRAINT "EstimateAddon_addon_id_fkey" FOREIGN KEY ("addon_id") REFERENCES "Addon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateAddon" ADD CONSTRAINT "EstimateAddon_addon_product_id_fkey" FOREIGN KEY ("addon_product_id") REFERENCES "AddonProduct"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateAttachment" ADD CONSTRAINT "EstimateAttachment_estimate_id_fkey" FOREIGN KEY ("estimate_id") REFERENCES "Estimate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateAttachment" ADD CONSTRAINT "EstimateAttachment_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateComment" ADD CONSTRAINT "EstimateComment_estimate_id_fkey" FOREIGN KEY ("estimate_id") REFERENCES "Estimate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateComment" ADD CONSTRAINT "EstimateComment_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateVersion" ADD CONSTRAINT "EstimateVersion_estimate_id_fkey" FOREIGN KEY ("estimate_id") REFERENCES "Estimate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_estimate_id_fkey" FOREIGN KEY ("estimate_id") REFERENCES "Estimate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_consultant_id_fkey" FOREIGN KEY ("consultant_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_contractor_id_fkey" FOREIGN KEY ("contractor_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectMilestone" ADD CONSTRAINT "ProjectMilestone_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectPayment" ADD CONSTRAINT "ProjectPayment_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectPayment" ADD CONSTRAINT "ProjectPayment_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "ProjectMilestone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectUpdate" ADD CONSTRAINT "ProjectUpdate_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectUpdate" ADD CONSTRAINT "ProjectUpdate_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectUpdateMedia" ADD CONSTRAINT "ProjectUpdateMedia_project_update_id_fkey" FOREIGN KEY ("project_update_id") REFERENCES "ProjectUpdate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectChatMessage" ADD CONSTRAINT "ProjectChatMessage_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectChatMessage" ADD CONSTRAINT "ProjectChatMessage_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectChatMessage" ADD CONSTRAINT "ProjectChatMessage_reply_to_id_fkey" FOREIGN KEY ("reply_to_id") REFERENCES "ProjectChatMessage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectDocument" ADD CONSTRAINT "ProjectDocument_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectDocument" ADD CONSTRAINT "ProjectDocument_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

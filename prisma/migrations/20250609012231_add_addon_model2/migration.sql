-- CreateTable
CREATE TABLE "AddonSubcategory" (
    "id" TEXT NOT NULL,
    "addon_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image_url" TEXT,
    "image_key" TEXT,
    "image_file_name" TEXT,
    "image_file_type" TEXT,
    "image_file_size" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "AddonSubcategory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AddonSubcategory_addon_id_name_key" ON "AddonSubcategory"("addon_id", "name");

-- AddForeignKey
ALTER TABLE "AddonSubcategory" ADD CONSTRAINT "AddonSubcategory_addon_id_fkey" FOREIGN KEY ("addon_id") REFERENCES "Addon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

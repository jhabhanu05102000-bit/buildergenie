-- CreateTable
CREATE TABLE "AddonProduct" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "image_url" TEXT,
    "image_key" TEXT,
    "image_file_name" TEXT,
    "image_file_type" TEXT,
    "image_file_size" INTEGER,
    "category_id" TEXT NOT NULL,
    "addon_id" TEXT NOT NULL,
    "subcategory_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "AddonProduct_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AddonProduct_category_id_addon_id_subcategory_id_name_key" ON "AddonProduct"("category_id", "addon_id", "subcategory_id", "name");

-- AddForeignKey
ALTER TABLE "AddonProduct" ADD CONSTRAINT "AddonProduct_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AddonProduct" ADD CONSTRAINT "AddonProduct_addon_id_fkey" FOREIGN KEY ("addon_id") REFERENCES "Addon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AddonProduct" ADD CONSTRAINT "AddonProduct_subcategory_id_fkey" FOREIGN KEY ("subcategory_id") REFERENCES "AddonSubcategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

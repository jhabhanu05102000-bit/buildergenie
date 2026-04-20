-- CreateTable
CREATE TABLE "EstimateManager" (
    "id" TEXT NOT NULL,
    "estimate_id" TEXT NOT NULL,
    "manager_id" TEXT NOT NULL,
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assigned_by" TEXT NOT NULL,

    CONSTRAINT "EstimateManager_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EstimateManager_estimate_id_idx" ON "EstimateManager"("estimate_id");

-- CreateIndex
CREATE INDEX "EstimateManager_manager_id_idx" ON "EstimateManager"("manager_id");

-- CreateIndex
CREATE UNIQUE INDEX "EstimateManager_estimate_id_manager_id_key" ON "EstimateManager"("estimate_id", "manager_id");

-- AddForeignKey
ALTER TABLE "EstimateManager" ADD CONSTRAINT "EstimateManager_estimate_id_fkey" FOREIGN KEY ("estimate_id") REFERENCES "Estimate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateManager" ADD CONSTRAINT "EstimateManager_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateManager" ADD CONSTRAINT "EstimateManager_assigned_by_fkey" FOREIGN KEY ("assigned_by") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


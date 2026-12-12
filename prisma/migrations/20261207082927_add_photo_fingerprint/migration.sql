-- CreateTable
CREATE TABLE "PhotoFingerprint" (
    "id" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "pHash" VARCHAR(64) NOT NULL,
    "propertyId" TEXT NOT NULL,
    "uploadedById" UUID NOT NULL,
    "isDuplicate" BOOLEAN NOT NULL DEFAULT false,
    "matchedWith" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PhotoFingerprint_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PhotoFingerprint_storageKey_key" ON "PhotoFingerprint"("storageKey");

-- CreateIndex
CREATE INDEX "PhotoFingerprint_pHash_idx" ON "PhotoFingerprint"("pHash");

-- CreateIndex
CREATE INDEX "PhotoFingerprint_uploadedById_idx" ON "PhotoFingerprint"("uploadedById");

-- CreateIndex
CREATE INDEX "PhotoFingerprint_propertyId_idx" ON "PhotoFingerprint"("propertyId");

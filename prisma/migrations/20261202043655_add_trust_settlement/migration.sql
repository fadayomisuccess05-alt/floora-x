-- CreateEnum
CREATE TYPE "SettlementKind" AS ENUM ('RELEASE', 'REFUND', 'SPLIT');

-- AlterEnum
ALTER TYPE "TrustStatus" ADD VALUE 'SETTLING';

-- AlterTable
ALTER TABLE "TrustTransaction" ADD COLUMN     "reminder1At" TIMESTAMP(3),
ADD COLUMN     "reminder2At" TIMESTAMP(3),
ADD COLUMN     "windowEndedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "TrustSettlement" (
    "id" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "kind" "SettlementKind" NOT NULL,
    "payoutNaira" BIGINT NOT NULL,
    "refundNaira" BIGINT NOT NULL,
    "reference" TEXT NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'INITIATED',
    "providerStatus" TEXT,
    "reason" TEXT,
    "actorId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "TrustSettlement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TrustSettlement_reference_key" ON "TrustSettlement"("reference");

-- CreateIndex
CREATE INDEX "TrustSettlement_transactionId_idx" ON "TrustSettlement"("transactionId");

-- CreateIndex
CREATE INDEX "TrustSettlement_status_createdAt_idx" ON "TrustSettlement"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "TrustSettlement" ADD CONSTRAINT "TrustSettlement_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "TrustTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

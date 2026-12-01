-- CreateEnum
CREATE TYPE "TrustStatus" AS ENUM ('AWAITING_AGREEMENT', 'AWAITING_PAYMENT', 'FUNDED', 'DISPUTED', 'COMPLETED', 'REFUNDED', 'CANCELLED', 'EXPIRED');

-- CreateTable
CREATE TABLE "TrustSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "clientFeeBps" INTEGER NOT NULL DEFAULT 100,
    "sellerFeeBps" INTEGER NOT NULL DEFAULT 100,
    "maxAmountNaira" INTEGER NOT NULL DEFAULT 5000000,
    "agreementHours" INTEGER NOT NULL DEFAULT 72,
    "paymentHours" INTEGER NOT NULL DEFAULT 48,
    "confirmationHours" INTEGER NOT NULL DEFAULT 72,
    "evidenceDays" INTEGER NOT NULL DEFAULT 3,
    "decisionDays" INTEGER NOT NULL DEFAULT 7,
    "updatedById" UUID,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrustSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrustTransaction" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "offerId" TEXT,
    "propertyId" TEXT NOT NULL,
    "clientId" UUID NOT NULL,
    "payeeId" UUID NOT NULL,
    "agencyId" TEXT,
    "createdById" UUID NOT NULL,
    "transactionType" "TransactionType" NOT NULL,
    "propertyTitle" TEXT NOT NULL,
    "protectedAmount" BIGINT NOT NULL,
    "clientFee" BIGINT NOT NULL,
    "sellerFee" BIGINT NOT NULL,
    "clientFeeBps" INTEGER NOT NULL,
    "sellerFeeBps" INTEGER NOT NULL,
    "clientPays" BIGINT NOT NULL,
    "payoutAmount" BIGINT NOT NULL,
    "lineItems" JSONB NOT NULL,
    "conditions" TEXT,
    "agreementText" TEXT NOT NULL,
    "expectedCompletionAt" TIMESTAMP(3) NOT NULL,
    "status" "TrustStatus" NOT NULL DEFAULT 'AWAITING_AGREEMENT',
    "agreementDeadline" TIMESTAMP(3) NOT NULL,
    "paymentDeadline" TIMESTAMP(3),
    "clientAcceptedAt" TIMESTAMP(3),
    "payeeAcceptedAt" TIMESTAMP(3),
    "fundedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrustTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrustFunding" (
    "id" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "amountNaira" BIGINT NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'INITIATED',
    "providerStatus" TEXT,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrustFunding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrustEvent" (
    "id" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "actorId" UUID,
    "type" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrustEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TrustTransaction_reference_key" ON "TrustTransaction"("reference");

-- CreateIndex
CREATE INDEX "TrustTransaction_clientId_status_idx" ON "TrustTransaction"("clientId", "status");

-- CreateIndex
CREATE INDEX "TrustTransaction_payeeId_status_idx" ON "TrustTransaction"("payeeId", "status");

-- CreateIndex
CREATE INDEX "TrustTransaction_status_paymentDeadline_idx" ON "TrustTransaction"("status", "paymentDeadline");

-- CreateIndex
CREATE INDEX "TrustTransaction_propertyId_idx" ON "TrustTransaction"("propertyId");

-- CreateIndex
CREATE INDEX "TrustTransaction_offerId_idx" ON "TrustTransaction"("offerId");

-- CreateIndex
CREATE UNIQUE INDEX "TrustFunding_reference_key" ON "TrustFunding"("reference");

-- CreateIndex
CREATE INDEX "TrustFunding_transactionId_idx" ON "TrustFunding"("transactionId");

-- CreateIndex
CREATE INDEX "TrustEvent_transactionId_createdAt_idx" ON "TrustEvent"("transactionId", "createdAt");

-- AddForeignKey
ALTER TABLE "TrustTransaction" ADD CONSTRAINT "TrustTransaction_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrustTransaction" ADD CONSTRAINT "TrustTransaction_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrustTransaction" ADD CONSTRAINT "TrustTransaction_payeeId_fkey" FOREIGN KEY ("payeeId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrustFunding" ADD CONSTRAINT "TrustFunding_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "TrustTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrustEvent" ADD CONSTRAINT "TrustEvent_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "TrustTransaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "AgentPromoStatus" AS ENUM ('NOT_ELIGIBLE', 'AWARDED', 'EXPIRED');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "promoAwardedAt" TIMESTAMP(3),
ADD COLUMN     "promoEligibleAt" TIMESTAMP(3),
ADD COLUMN     "promoMonths" INTEGER,
ADD COLUMN     "promoStatus" "AgentPromoStatus" NOT NULL DEFAULT 'NOT_ELIGIBLE';

-- CreateTable
CREATE TABLE "PropertySearch" (
    "id" TEXT NOT NULL,
    "userId" UUID,
    "sessionId" TEXT,
    "keyword" TEXT,
    "location" TEXT,
    "category" TEXT,
    "propertyType" TEXT,
    "transactionType" TEXT,
    "minPrice" BIGINT,
    "maxPrice" BIGINT,
    "bedrooms" INTEGER,
    "matchCount" INTEGER NOT NULL DEFAULT 0,
    "hasResults" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PropertySearch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PropertySearch_createdAt_idx" ON "PropertySearch"("createdAt");

-- CreateIndex
CREATE INDEX "PropertySearch_location_idx" ON "PropertySearch"("location");

-- CreateIndex
CREATE INDEX "PropertySearch_category_idx" ON "PropertySearch"("category");

-- CreateIndex
CREATE INDEX "PropertySearch_transactionType_idx" ON "PropertySearch"("transactionType");

-- CreateIndex
CREATE INDEX "PropertySearch_userId_idx" ON "PropertySearch"("userId");

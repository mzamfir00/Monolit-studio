-- AlterEnum
ALTER TYPE "Branch" ADD VALUE 'art';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Material" ADD VALUE 'COPPER';
ALTER TYPE "Material" ADD VALUE 'BRONZE';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "artwork" TEXT,
ADD COLUMN     "occasions" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "panelColumns" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "panelRows" INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE "SeedBatch" (
    "id" TEXT NOT NULL,
    "appliedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SeedBatch_pkey" PRIMARY KEY ("id")
);


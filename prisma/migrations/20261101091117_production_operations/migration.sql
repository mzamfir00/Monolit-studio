-- CreateEnum
CREATE TYPE "ShippingMethod" AS ENUM ('COURIER_STANDARD', 'LOCKER_EASYBOX');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "confirmationEmailAt" TIMESTAMP(3),
ADD COLUMN     "courierProvider" TEXT,
ADD COLUMN     "invoiceClaimedAt" TIMESTAMP(3),
ADD COLUMN     "invoiceError" TEXT,
ADD COLUMN     "invoiceIssuedAt" TIMESTAMP(3),
ADD COLUMN     "invoiceNumber" TEXT,
ADD COLUMN     "invoicePdfUrl" TEXT,
ADD COLUMN     "invoiceProvider" TEXT,
ADD COLUMN     "invoiceSeries" TEXT,
ADD COLUMN     "lockerId" TEXT,
ADD COLUMN     "lockerName" TEXT,
ADD COLUMN     "productionEmailAt" TIMESTAMP(3),
ADD COLUMN     "reviewEmailAt" TIMESTAMP(3),
ADD COLUMN     "shippedEmailAt" TIMESTAMP(3),
ADD COLUMN     "shippingMethod" "ShippingMethod" NOT NULL DEFAULT 'COURIER_STANDARD';

-- CreateTable
CREATE TABLE "OrderAddon" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPriceBani" INTEGER NOT NULL,
    "lineTotalBani" INTEGER NOT NULL,

    CONSTRAINT "OrderAddon_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OrderAddon_orderId_idx" ON "OrderAddon"("orderId");

-- AddForeignKey
ALTER TABLE "OrderAddon" ADD CONSTRAINT "OrderAddon_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;


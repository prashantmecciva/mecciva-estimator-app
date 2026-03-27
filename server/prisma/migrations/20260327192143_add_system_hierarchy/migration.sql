-- CreateEnum
CREATE TYPE "DetailType" AS ENUM ('HEAD', 'HORIZONTAL', 'SILL', 'VERTICAL', 'JAMB');

-- CreateTable
CREATE TABLE "SystemType" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "width" TEXT NOT NULL,
    "depth" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'Curtain Wall',
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SystemType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SystemDetail" (
    "id" TEXT NOT NULL,
    "systemId" TEXT NOT NULL,
    "detailType" "DetailType" NOT NULL,

    CONSTRAINT "SystemDetail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SystemPart" (
    "id" TEXT NOT NULL,
    "detailId" TEXT NOT NULL,
    "partDescription" TEXT NOT NULL,
    "partNumber" TEXT NOT NULL,
    "stockLength" TEXT NOT NULL DEFAULT '24''',
    "unitPrice" DECIMAL(10,2),
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "SystemPart_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SystemType_code_key" ON "SystemType"("code");

-- AddForeignKey
ALTER TABLE "SystemDetail" ADD CONSTRAINT "SystemDetail_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "SystemType"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SystemPart" ADD CONSTRAINT "SystemPart_detailId_fkey" FOREIGN KEY ("detailId") REFERENCES "SystemDetail"("id") ON DELETE CASCADE ON UPDATE CASCADE;

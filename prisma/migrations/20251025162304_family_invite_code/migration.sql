/*
  Warnings:

  - You are about to drop the column `emailVerified` on the `User` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[inviteCode]` on the table `Family` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Family" ADD COLUMN     "inviteCode" TEXT;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "emailVerified";

-- CreateIndex
CREATE UNIQUE INDEX "Family_inviteCode_key" ON "Family"("inviteCode");

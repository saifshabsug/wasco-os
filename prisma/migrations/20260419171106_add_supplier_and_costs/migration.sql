-- CreateTable
CREATE TABLE "OrderCost" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "documentId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "amount" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "supplierId" TEXT,
    "incurredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OrderCost_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "OrderCost_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Document" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "docType" TEXT NOT NULL,
    "docNumber" TEXT NOT NULL,
    "docDate" DATETIME NOT NULL,
    "expirationDate" DATETIME,
    "clientId" TEXT NOT NULL,
    "supplierId" TEXT,
    "clientPrqRef" TEXT,
    "clientPoRef" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "countryCode" TEXT NOT NULL,
    "countryOfOrigin" TEXT NOT NULL DEFAULT 'CHINA',
    "miscCharges" REAL NOT NULL DEFAULT 0,
    "termsConditions" TEXT NOT NULL DEFAULT '[]',
    "clientSnapshot" TEXT NOT NULL DEFAULT '{}',
    "totalAmount" REAL NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Document_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Document_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Document" ("clientId", "clientPoRef", "clientPrqRef", "clientSnapshot", "countryCode", "countryOfOrigin", "createdAt", "docDate", "docNumber", "docType", "expirationDate", "id", "miscCharges", "notes", "status", "termsConditions", "totalAmount", "updatedAt") SELECT "clientId", "clientPoRef", "clientPrqRef", "clientSnapshot", "countryCode", "countryOfOrigin", "createdAt", "docDate", "docNumber", "docType", "expirationDate", "id", "miscCharges", "notes", "status", "termsConditions", "totalAmount", "updatedAt" FROM "Document";
DROP TABLE "Document";
ALTER TABLE "new_Document" RENAME TO "Document";
CREATE UNIQUE INDEX "Document_docNumber_key" ON "Document"("docNumber");
CREATE INDEX "Document_docType_idx" ON "Document"("docType");
CREATE INDEX "Document_clientId_idx" ON "Document"("clientId");
CREATE INDEX "Document_supplierId_idx" ON "Document"("supplierId");
CREATE INDEX "Document_status_idx" ON "Document"("status");
CREATE INDEX "Document_docDate_idx" ON "Document"("docDate");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "OrderCost_documentId_idx" ON "OrderCost"("documentId");

-- CreateIndex
CREATE INDEX "OrderCost_supplierId_idx" ON "OrderCost"("supplierId");

-- CreateIndex
CREATE INDEX "OrderCost_category_idx" ON "OrderCost"("category");

-- CreateTable
CREATE TABLE "Profile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "felder" TEXT NOT NULL,
    "gewichte" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Property" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'gefunden',
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "notiz" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DataPoint" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "propertyId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT,
    "quelle" TEXT NOT NULL DEFAULT '',
    "datum" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'fehlt',
    CONSTRAINT "DataPoint_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Loan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "propertyId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "name" TEXT NOT NULL,
    "typ" TEXT NOT NULL DEFAULT 'bank',
    "rest" BOOLEAN NOT NULL DEFAULT false,
    "betragCent" INTEGER,
    "sollzins" TEXT NOT NULL,
    "tilgung" TEXT NOT NULL,
    "zinsbindungJahre" INTEGER NOT NULL,
    "anschlusszins" TEXT,
    "sondertilgungCent" INTEGER,
    "tilgungsfreiMonate" INTEGER NOT NULL DEFAULT 0,
    "quelle" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'geschätzt',
    CONSTRAINT "Loan_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Scenario" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "propertyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "params" TEXT NOT NULL,
    CONSTRAINT "Scenario_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChecklistItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "propertyId" TEXT NOT NULL,
    "typ" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "text" TEXT NOT NULL,
    "erledigt" BOOLEAN NOT NULL DEFAULT false,
    "notiz" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "ChecklistItem_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "propertyId" TEXT,
    "art" TEXT NOT NULL,
    "dateiname" TEXT NOT NULL DEFAULT '',
    "text" TEXT NOT NULL,
    "extrahiert" TEXT NOT NULL DEFAULT '{}',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Document_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Actual" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "propertyId" TEXT NOT NULL,
    "monat" TEXT NOT NULL,
    "mieteCent" INTEGER NOT NULL DEFAULT 0,
    "kostenCent" INTEGER NOT NULL DEFAULT 0,
    "notiz" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "Actual_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "DataPoint_propertyId_key_key" ON "DataPoint"("propertyId", "key");

-- CreateIndex
CREATE UNIQUE INDEX "Actual_propertyId_monat_key" ON "Actual"("propertyId", "monat");

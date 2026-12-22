-- CreateTable
CREATE TABLE "Inserat" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "schluessel" TEXT NOT NULL,
    "portal" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "titel" TEXT NOT NULL DEFAULT '',
    "kaufpreis" TEXT,
    "wohnflaeche" TEXT,
    "zimmer" TEXT,
    "kaltmiete" TEXT,
    "plz" TEXT,
    "ort" TEXT,
    "ausschnitt" TEXT NOT NULL DEFAULT '',
    "mailBetreff" TEXT NOT NULL DEFAULT '',
    "mailDatum" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'neu',
    "propertyId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "AbrufLauf" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "start" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "quelle" TEXT NOT NULL,
    "mails" INTEGER NOT NULL DEFAULT 0,
    "gefunden" INTEGER NOT NULL DEFAULT 0,
    "neu" INTEGER NOT NULL DEFAULT 0,
    "fehler" TEXT NOT NULL DEFAULT ''
);

-- CreateTable
CREATE TABLE "AbrufStand" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "uidValidity" TEXT NOT NULL,
    "letzteUid" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Inserat_schluessel_key" ON "Inserat"("schluessel");

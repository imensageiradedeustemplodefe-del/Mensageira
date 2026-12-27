-- Secretaria: atas de reunião numeradas por ano
CREATE TABLE "meeting_minutes" (
    "id" UUID NOT NULL,
    "year" INTEGER NOT NULL,
    "number" INTEGER NOT NULL,
    "meeting" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "start_time" TEXT NOT NULL DEFAULT '',
    "end_time" TEXT NOT NULL DEFAULT '',
    "location" TEXT NOT NULL,
    "president" TEXT NOT NULL,
    "secretary" TEXT NOT NULL,
    "attendees" TEXT NOT NULL DEFAULT '',
    "agenda" TEXT NOT NULL DEFAULT '',
    "body" TEXT NOT NULL,
    "decisions" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meeting_minutes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "meeting_minutes_year_number_key" ON "meeting_minutes"("year", "number");

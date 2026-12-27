-- Secretaria: escalas do mês (preleitor da Palavra e recepção) e ofícios numerados por ano
CREATE TABLE "duty_rosters" (
    "id" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "rows" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "duty_rosters_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "duty_rosters_kind_month_key" ON "duty_rosters"("kind", "month");

CREATE TABLE "official_letters" (
    "id" UUID NOT NULL,
    "year" INTEGER NOT NULL,
    "number" INTEGER NOT NULL,
    "date" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "recipient_role" TEXT NOT NULL DEFAULT '',
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "signer" TEXT NOT NULL,
    "signer_role" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "official_letters_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "official_letters_year_number_key" ON "official_letters"("year", "number");

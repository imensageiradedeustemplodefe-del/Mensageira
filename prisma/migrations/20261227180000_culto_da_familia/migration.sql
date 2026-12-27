-- O culto de domingo se chama "Culto da Família": troca "Culto Dominical" onde já estiver salvo
UPDATE "site_settings" SET "description" = 'Horário do Culto da Família (domingo)' WHERE "setting_key" = 'sunday_service_time';
UPDATE "site_settings" SET "display_name" = regexp_replace("display_name", 'culto dominical', 'Culto da Família', 'gi') WHERE "display_name" ILIKE '%culto dominical%';
UPDATE "site_settings" SET "setting_value" = regexp_replace("setting_value", 'culto dominical', 'Culto da Família', 'gi') WHERE "setting_value" ILIKE '%culto dominical%';

UPDATE "events" SET "title" = regexp_replace("title", 'culto dominical', 'Culto da Família', 'gi') WHERE "title" ILIKE '%culto dominical%';
UPDATE "events" SET "description" = regexp_replace("description", 'culto dominical', 'Culto da Família', 'gi') WHERE "description" ILIKE '%culto dominical%';

UPDATE "event_templates" SET "name" = regexp_replace("name", 'culto dominical', 'Culto da Família', 'gi') WHERE "name" ILIKE '%culto dominical%';
UPDATE "event_templates" SET "title" = regexp_replace("title", 'culto dominical', 'Culto da Família', 'gi') WHERE "title" ILIKE '%culto dominical%';
UPDATE "event_templates" SET "description" = regexp_replace("description", 'culto dominical', 'Culto da Família', 'gi') WHERE "description" ILIKE '%culto dominical%';

UPDATE "live_streams" SET "title" = regexp_replace("title", 'culto dominical', 'Culto da Família', 'gi') WHERE "title" ILIKE '%culto dominical%';
UPDATE "live_streams" SET "description" = regexp_replace("description", 'culto dominical', 'Culto da Família', 'gi') WHERE "description" ILIKE '%culto dominical%';

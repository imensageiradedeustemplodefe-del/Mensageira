import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { error, handler, json, parseBody, requireAdmin } from "@/lib/api";
import { isMonth, ROSTER_KINDS, shiftMonth, sortRows, type RosterRow } from "@/lib/duty-rosters";

const rosterBody = z
  .object({
    kind: z.enum(ROSTER_KINDS),
    month: z.string().refine(isMonth, "mês inválido"),
    rows: z
      .array(
        z.object({
          date: z.string().regex(/^\d{4}-\d{2}-(0[1-9]|[12]\d|3[01])$/, "data inválida"),
          time: z.string().regex(/^(\d{2}:\d{2})?$/, "horário inválido"),
          title: z.string().trim().min(1, "preencha o nome do culto").max(200),
          names: z.string().trim().max(500),
        }),
      )
      .max(100),
  })
  .refine((b) => b.rows.every((r) => r.date.startsWith(b.month)), "Há uma data fora do mês da escala");

// As duas escalas do mês (null = ainda não salva) e os cultos publicados, para montar as linhas
export const GET = handler(async (req) => {
  await requireAdmin();
  const month = new URL(req.url).searchParams.get("month");
  if (!isMonth(month)) return error("Mês inválido");
  const saved = await prisma.dutyRoster.findMany({ where: { month } });
  const events = await prisma.event.findMany({
    where: {
      isPublished: true,
      category: { not: "lavacar" },
      eventDate: { gte: new Date(`${month}-01T00:00:00-03:00`), lt: new Date(`${shiftMonth(month, 1)}-01T00:00:00-03:00`) },
    },
    orderBy: { eventDate: "asc" },
    select: { title: true, eventDate: true },
  });
  const tz = { timeZone: "America/Sao_Paulo" } as const;
  const rowsOf = (kind: string) => (saved.find((r) => r.kind === kind)?.rows as unknown as RosterRow[] | undefined) ?? null;
  return json({
    palavra: rowsOf("palavra"),
    recepcao: rowsOf("recepcao"),
    events: events.map((e): RosterRow => ({
      date: e.eventDate.toLocaleDateString("en-CA", tz),
      time: e.eventDate.toLocaleTimeString("pt-BR", { ...tz, hour: "2-digit", minute: "2-digit" }),
      title: e.title,
      names: "",
    })),
  });
});

// Salva a escala inteira do mês
export const PUT = handler(async (req) => {
  await requireAdmin();
  const { kind, month, rows } = await parseBody(req, rosterBody);
  const sorted = sortRows(rows);
  const data = sorted.map((r) => ({ ...r }));
  await prisma.dutyRoster.upsert({ where: { kind_month: { kind, month } }, create: { kind, month, rows: data }, update: { rows: data } });
  return json({ rows: sorted });
});

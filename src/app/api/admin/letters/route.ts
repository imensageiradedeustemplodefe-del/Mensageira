import { prisma } from "@/lib/prisma";
import { handler, json, parseBody, requireAdmin } from "@/lib/api";
import { snake } from "@/lib/case";
import { letterBody, letterData } from "@/lib/letter-records";

export const GET = handler(async () => {
  await requireAdmin();
  const rows = await prisma.officialLetter.findMany({ orderBy: [{ year: "desc" }, { number: "desc" }] });
  return json(snake(rows));
});

// Cria um ofício com o próximo número do ano da data dele (1/2027, 2/2027...)
export const POST = handler(async (req) => {
  await requireAdmin();
  const data = letterData(await parseBody(req, letterBody));
  const year = Number(data.date.slice(0, 4));
  for (let attempt = 0; ; attempt++) {
    const last = await prisma.officialLetter.findFirst({ where: { year }, orderBy: { number: "desc" }, select: { number: true } });
    try {
      const record = await prisma.officialLetter.create({ data: { ...data, year, number: (last?.number ?? 0) + 1 } });
      return json(snake(record), { status: 201 });
    } catch (err) {
      // dois ofícios criados ao mesmo tempo: tenta o número seguinte
      if (attempt < 3 && (err as { code?: string }).code === "P2002") continue;
      throw err;
    }
  }
});

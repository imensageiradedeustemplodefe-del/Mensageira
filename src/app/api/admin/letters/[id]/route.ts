import { prisma } from "@/lib/prisma";
import { error, handler, json, param, parseBody, requireAdmin } from "@/lib/api";
import { snake } from "@/lib/case";
import { letterBody, letterData } from "@/lib/letter-records";

type Ctx = { params: Promise<{ id: string }> };

const UUID = /^[0-9a-f-]{36}$/i;
const find = async (id: string) => (UUID.test(id) ? prisma.officialLetter.findUnique({ where: { id } }) : null);

// Corrige um ofício (mantém o número)
export const PATCH = handler(async (req, ctx: Ctx) => {
  await requireAdmin();
  const existing = await find(await param(ctx, "id"));
  if (!existing) return error("Ofício não encontrado", 404);
  const data = letterData(await parseBody(req, letterBody));
  if (Number(data.date.slice(0, 4)) !== existing.year) {
    return error(`Este ofício é de ${existing.year}. Para outro ano, duplique o ofício: ele recebe um número novo.`);
  }
  return json(snake(await prisma.officialLetter.update({ where: { id: existing.id }, data })));
});

export const DELETE = handler(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const existing = await find(await param(ctx, "id"));
  if (!existing) return error("Ofício não encontrado", 404);
  await prisma.officialLetter.delete({ where: { id: existing.id } });
  return json({ success: true });
});

import { prisma } from "@/lib/prisma";
import { error, handler, json, param, parseBody, requireAdmin } from "@/lib/api";
import { snake } from "@/lib/case";
import { minutesBody, minutesData } from "@/lib/minutes-records";

type Ctx = { params: Promise<{ id: string }> };

const UUID = /^[0-9a-f-]{36}$/i;
const find = async (id: string) => (UUID.test(id) ? prisma.meetingMinutes.findUnique({ where: { id } }) : null);

// Corrige uma ata (mantém o número)
export const PATCH = handler(async (req, ctx: Ctx) => {
  await requireAdmin();
  const existing = await find(await param(ctx, "id"));
  if (!existing) return error("Ata não encontrada", 404);
  const data = minutesData(await parseBody(req, minutesBody));
  if (Number(data.date.slice(0, 4)) !== existing.year) {
    return error(`Esta ata é de ${existing.year}. Para outro ano, crie uma ata nova.`);
  }
  return json(snake(await prisma.meetingMinutes.update({ where: { id: existing.id }, data })));
});

export const DELETE = handler(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const existing = await find(await param(ctx, "id"));
  if (!existing) return error("Ata não encontrada", 404);
  await prisma.meetingMinutes.delete({ where: { id: existing.id } });
  return json({ success: true });
});

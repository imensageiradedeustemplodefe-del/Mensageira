import { z } from "zod";
import { isDate } from "@/lib/letter-records";

const required = (message: string, max = 200) => z.string().trim().min(1, message).max(max);
const time = z.string().regex(/^(([01]\d|2[0-3]):[0-5]\d)?$/, "horário inválido");

// Corpo enviado pelo formulário de ata (criar e editar)
export const minutesBody = z.object({
  meeting: required("preencha o tipo de reunião"),
  date: z.string().refine(isDate, "data inválida"),
  start_time: time,
  end_time: time,
  location: required("preencha o local", 300),
  president: required("preencha quem presidiu"),
  secretary: required("preencha quem secretariou"),
  attendees: z.string().trim().max(10_000),
  agenda: z.string().trim().max(10_000),
  body: required("escreva o que foi tratado", 50_000),
  decisions: z.string().trim().max(20_000),
});

export function minutesData(b: z.infer<typeof minutesBody>) {
  const { start_time: startTime, end_time: endTime, ...rest } = b;
  return { ...rest, startTime, endTime };
}

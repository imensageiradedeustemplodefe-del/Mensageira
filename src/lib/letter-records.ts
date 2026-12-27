import { z } from "zod";

export const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

// Corpo enviado pelo formulário de ofício (criar e editar)
export const letterBody = z.object({
  date: z.string().refine(isDate, "data inválida"),
  recipient: z.string().trim().min(1, "preencha o destinatário").max(200),
  recipient_role: z.string().trim().max(300),
  subject: z.string().trim().min(1, "preencha o assunto").max(300),
  body: z.string().trim().min(1, "escreva o texto").max(20_000),
  signer: z.string().trim().min(1, "preencha quem assina").max(200),
  signer_role: z.string().trim().max(200),
});

export function letterData(b: z.infer<typeof letterBody>) {
  const { recipient_role: recipientRole, signer_role: signerRole, ...rest } = b;
  return { ...rest, recipientRole, signerRole };
}

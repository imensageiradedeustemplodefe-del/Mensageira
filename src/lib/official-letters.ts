// Ofícios da secretaria: modelos de partida e textos usados no formulário e na impressão.

import { ADDRESS } from "@/lib/seo";

export interface LetterFields {
  date: string; // AAAA-MM-DD
  recipient: string;
  recipient_role: string;
  subject: string;
  body: string;
  signer: string;
  signer_role: string;
}

export interface LetterTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
}

// O que está entre [colchetes] é para a secretaria trocar
export const LETTER_TEMPLATES: LetterTemplate[] = [
  { id: "branco", name: "Em branco", subject: "", body: "" },
  {
    id: "doacao",
    name: "Solicitação de doação",
    subject: "Solicitação de Doação",
    body: "Prezado(a) Sr(a),\n\nA Igreja Mensageira de Deus Templo de Fé, entidade sem fins lucrativos, vem por meio desta solicitar a doação de [o que está sendo pedido], para que possamos [finalidade]. Informamos que a Igreja Mensageira de Deus Templo de Fé oferece encontros sociais para seus membros e comunidade.\n\nSem mais para o momento, agradecemos a colaboração com a nossa igreja.\n\nAtenciosamente,",
  },
  {
    id: "dispensa",
    name: "Dispensa de festividades",
    subject: "DECLARAÇÃO DE NÃO PARTICIPAÇÃO EM FESTIVIDADES",
    body: "Declaramos que [nome completo], CPF nº [CPF], é membro(a) da Igreja Mensageira de Deus Templo de Fé. Vimos por meio desta solicitar a dispensa da sua participação nas atividades e festividades referentes à [nome da festa], organizadas pela instituição de ensino, por motivo da sua religião evangélica.\n\nAtenciosamente,",
  },
  {
    id: "convite",
    name: "Convite",
    subject: "Convite para [nome do evento]",
    body: "Prezado(a) Senhor(a),\n\nA Igreja Mensageira de Deus Templo de Fé tem a honra de convidar Vossa Senhoria para [nome do evento], que será realizado no dia [data], às [horário], em [local].\n\nSua presença será motivo de grande alegria para todos nós.\n\nAtenciosamente,",
  },
  {
    id: "agradecimento",
    name: "Agradecimento",
    subject: "Agradecimento",
    body: "Prezado(a) Senhor(a),\n\nA Igreja Mensageira de Deus Templo de Fé vem, por meio deste, agradecer por [motivo do agradecimento].\n\nSua colaboração foi muito importante para nós. Que Deus continue abençoando sua vida e seu trabalho.\n\nAtenciosamente,",
  },
  {
    id: "recomendacao",
    name: "Carta de recomendação",
    subject: "Carta de recomendação",
    body: "A paz do Senhor.\n\nApresentamos o(a) irmão(ã) [nome completo], membro desta igreja, em plena comunhão conosco até a presente data.\n\nRecomendamos que o(a) recebam no Senhor, como convém aos santos.\n\nFraternalmente em Cristo,",
  },
];

/** Endereço do rodapé dos documentos. */
export const LETTER_FOOTER = `Rua Elias Biasi, nº 49, Bairro Berger, CEP ${ADDRESS.postalCode}, ${ADDRESS.city} - ${ADDRESS.state}`;

export const DEFAULT_SIGNER = { signer: "Gilmar José Radaelli", signer_role: "Pastor" };

export const letterNumber = (l: { number: number; year: number }) => `${l.number}/${l.year}`;

/** "8 de janeiro de 2027" */
export function longDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("pt-BR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
}

/** Trechos do modelo que ficaram sem preencher, ex.: "[data]". */
export function pendingBlanks(l: Pick<LetterFields, "subject" | "body">) {
  return [...new Set(`${l.subject}\n${l.body}`.match(/\[[^\]\n]+\]/g) ?? [])];
}

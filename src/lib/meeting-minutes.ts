// Atas de reunião da secretaria: campos e textos usados no formulário e na impressão.

export interface MinutesFields {
  meeting: string;
  date: string; // AAAA-MM-DD
  start_time: string; // HH:mm ou vazio
  end_time: string;
  location: string;
  president: string;
  secretary: string;
  attendees: string; // um por linha
  agenda: string; // um por linha
  body: string;
  decisions: string; // uma por linha
}

export const MEETING_SUGGESTIONS = ["Reunião da Diretoria", "Reunião de Obreiros", "Reunião de Liderança", "Assembleia Geral Ordinária", "Assembleia Geral Extraordinária"];

/** Uma entrada por linha, sem linhas vazias nem marcadores digitados ("- ", "1. ", "2) "). */
export function listItems(text: string) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim().replace(/^(?:[-•*]|\d{1,2}[.)])\s+/, ""))
    .filter(Boolean);
}

/** "19:30" → "19h30"; "20:00" → "20h" */
export const hourLabel = (time: string) => time.replace(/^0/, "").replace(":", "h").replace(/h00$/, "h");

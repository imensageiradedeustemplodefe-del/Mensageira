// Atas de reunião da secretaria: campos e textos usados no formulário e na impressão.

export interface MinutesFields {
  meeting: string;
  date: string; // AAAA-MM-DD
  start_time: string; // HH:mm ou vazio
  end_time: string;
  location: string;
  president: string;
  secretary: string;
  body: string;
}

/** Tipos de reunião oferecidos ao criar uma ata (o nome pode ser mudado no formulário). */
export const MEETING_TYPES = ["Reunião de Pastores", "Reunião de Antecedência da Ceia", "Reunião de Liderança", "Reunião de Obreiros", "Reunião da Diretoria", "Assembleia Geral"];

/**
 * Cada linha digitada vira um parágrafo; linha com marcador ("- ", "° ", "• ", "1. ", "2º ") vira item de lista.
 * Os números ficam como foram digitados; os outros marcadores viram "•".
 */
export function bodyLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^([-–•*°º]|\d{1,2}[.)º°])\s*(?=\D)(.+)$/);
      return m ? { marker: /^\d/.test(m[1]) ? m[1] : "•", text: m[2] } : { marker: null, text: l };
    });
}

/** "19:30" → "19h30"; "20:00" → "20h" */
export const hourLabel = (time: string) => time.replace(/^0/, "").replace(":", "h").replace(/h00$/, "h");

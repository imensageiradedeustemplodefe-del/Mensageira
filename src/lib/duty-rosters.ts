// Escalas da secretaria: uma por mês para quem prega e outra para quem fica na recepção.

export const ROSTER_KINDS = ["palavra", "recepcao"] as const;
export type RosterKind = (typeof ROSTER_KINDS)[number];

export const ROSTERS: Record<RosterKind, { title: string; column: string; placeholder: string; emoji: string }> = {
  palavra: { title: "Preleitor da Palavra", column: "Preleitor", placeholder: "Nome de quem vai pregar", emoji: "📖" },
  recepcao: { title: "Recepção", column: "Recepção", placeholder: "Ex.: Ana, Pedro", emoji: "🤝" },
};

export interface RosterRow {
  date: string; // AAAA-MM-DD
  time: string; // HH:mm ou vazio
  title: string;
  names: string;
}

export const isRosterKind = (v: unknown): v is RosterKind => typeof v === "string" && (ROSTER_KINDS as readonly string[]).includes(v);
export const isMonth = (v: unknown): v is string => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);

export function sortRows(rows: RosterRow[]) {
  return [...rows].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

/** Junta os cultos do mês que ainda não estão na escala (mesma data e mesmo nome = já está). */
export function addMissingRows(rows: RosterRow[], events: RosterRow[]) {
  const key = (r: RosterRow) => `${r.date}|${r.title.trim().toLowerCase()}`;
  const known = new Set(rows.map(key));
  return sortRows([...rows, ...events.filter((e) => !known.has(key(e)))]);
}

/** Meses e dias são datas "puras": tudo em UTC para o fuso do navegador não mudar o dia. */
const utc = (date: string) => new Date(`${date}T00:00:00Z`);

export function monthLabel(month: string) {
  const s = utc(`${month}-01`).toLocaleDateString("pt-BR", { timeZone: "UTC", month: "long", year: "numeric" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function shiftMonth(month: string, delta: number) {
  const d = utc(`${month}-01`);
  d.setUTCMonth(d.getUTCMonth() + delta);
  return d.toISOString().slice(0, 7);
}

/** "sex, 08/01" */
export function dayLabel(date: string) {
  const weekday = utc(date).toLocaleDateString("pt-BR", { timeZone: "UTC", weekday: "short" }).replace(".", "");
  return `${weekday}, ${date.slice(8, 10)}/${date.slice(5, 7)}`;
}

const normalize = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();

/** "Ana, Pedro e João" → [Ana, Pedro, João] */
export function splitNames(names: string) {
  return names.split(/[,;/\n]|\s+e\s+/i).map((n) => n.trim()).filter(Boolean);
}

/** Nomes desta linha que também estão na outra escala no mesmo dia. */
export function clashingNames(row: RosterRow, others: RosterRow[]) {
  const busy = new Set(others.filter((o) => o.date === row.date).flatMap((o) => splitNames(o.names).map(normalize)));
  return splitNames(row.names).filter((n) => busy.has(normalize(n)));
}

/** Texto da escala para colar no WhatsApp. */
export function rosterText(kind: RosterKind, month: string, rows: RosterRow[]) {
  const { title, emoji } = ROSTERS[kind];
  const lines = sortRows(rows).map((r) => `*${dayLabel(r.date)}*${r.time ? ` às ${r.time}` : ""} – ${r.title}\n${emoji} ${r.names.trim() || "a definir"}`);
  return [`*Escala: ${title}*\n${monthLabel(month)}`, ...lines].join("\n\n");
}

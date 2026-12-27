import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";
import { dayLabel, isMonth, isRosterKind, monthLabel, ROSTERS, type RosterRow } from "@/lib/duty-rosters";
import { DocumentSheet } from "@/components/print/DocumentSheet";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Escala", robots: { index: false, follow: false } };

const CSS = `
  .doc h1 { margin-top: 30px; }
  .month { text-align: center; color: #4a5a68; margin-bottom: 18px; }
  .roster { width: 100%; border-collapse: collapse; font-size: 11pt; line-height: 1.35; }
  .roster th { background: #14507f; color: #fff; text-align: left; font-weight: 700; padding: 8px 10px; }
  .roster td { border-bottom: 1px solid #c3cfd9; padding: 10px; vertical-align: top; overflow-wrap: anywhere; }
  .roster tbody tr:nth-child(even) td { background: rgba(27, 127, 196, .07); }
  .roster tr { break-inside: avoid; }
  .roster .names { font-weight: 700; }
`;

// Escala do mês em A4, pronta para imprimir ou salvar em PDF pelo navegador.
export default async function Page({ params }: { params: Promise<{ kind: string; month: string }> }) {
  if (!(await getStaffSession(["secretaria"]))) redirect("/admin");
  const { kind, month } = await params;
  if (!isRosterKind(kind) || !isMonth(month)) notFound();
  const roster = await prisma.dutyRoster.findUnique({ where: { kind_month: { kind, month } } });
  if (!roster) notFound();
  const rows = roster.rows as unknown as RosterRow[];

  return (
    <DocumentSheet css={CSS}>
      <h1>Escala: {ROSTERS[kind].title}</h1>
      <div className="month">{monthLabel(month)}</div>
      <table className="roster">
        <thead>
          <tr>
            <th style={{ width: 108, whiteSpace: "nowrap" }}>Dia</th>
            <th style={{ width: 76 }}>Horário</th>
            <th>Culto</th>
            <th style={{ width: "38%" }}>{ROSTERS[kind].column}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td style={{ whiteSpace: "nowrap" }}>{dayLabel(r.date)}</td>
              <td>{r.time}</td>
              <td>{r.title}</td>
              <td className="names">{r.names}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DocumentSheet>
  );
}

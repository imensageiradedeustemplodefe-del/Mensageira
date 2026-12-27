import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";
import { dayLabel, isMonth, isRosterKind, monthLabel, ROSTERS, type RosterRow } from "@/lib/duty-rosters";
import { SHARE_TITLE } from "@/lib/seo";
import { AutoPrint } from "@/components/print/AutoPrint";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Escala", robots: { index: false, follow: false } };

// Escala do mês em A4, pronta para imprimir ou salvar em PDF pelo navegador.
export default async function Page({ params }: { params: Promise<{ kind: string; month: string }> }) {
  if (!(await getStaffSession(["secretaria"]))) redirect("/admin");
  const { kind, month } = await params;
  if (!isRosterKind(kind) || !isMonth(month)) notFound();
  const roster = await prisma.dutyRoster.findUnique({ where: { kind_month: { kind, month } } });
  if (!roster) notFound();
  const rows = roster.rows as unknown as RosterRow[];

  return (
    <div className="roster-print">
      <AutoPrint />
      <style>{`
        @page { size: A4 portrait; margin: 15mm; }
        body { background: #fff !important; }
        .roster-print { color: #111; background: #fff; font-family: Roboto, Arial, sans-serif; padding: 24px; width: 100%; max-width: 800px; margin: 0 auto; }
        .roster-print .head { display: flex; align-items: center; gap: 14px; border-bottom: 3px solid #1E90FF; padding-bottom: 12px; }
        .roster-print h1 { font-size: 22px; font-weight: 700; margin: 0; }
        .roster-print .muted { color: #555; font-size: 13px; }
        .roster-print table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 14px; }
        .roster-print th, .roster-print td { border: 1px solid #bbb; padding: 9px 10px; text-align: left; vertical-align: top; }
        .roster-print th { background: #e8f2ff; font-weight: 700; }
        .roster-print td.names { font-weight: 700; }
        @media print { .no-print { display: none !important; } .roster-print { padding: 0; } tr { break-inside: avoid; } th { print-color-adjust: exact; } }
      `}</style>
      <div className="head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo-icon.png" alt="" width={56} height={56} />
        <div>
          <div className="muted">{SHARE_TITLE}</div>
          <h1>Escala: {ROSTERS[kind].title}</h1>
          <div className="muted">{monthLabel(month)}</div>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th style={{ width: 95 }}>Dia</th>
            <th style={{ width: 70 }}>Horário</th>
            <th>Culto</th>
            <th style={{ width: "38%" }}>{ROSTERS[kind].column}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td>{dayLabel(r.date)}</td>
              <td>{r.time}</td>
              <td>{r.title}</td>
              <td className="names">{r.names}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

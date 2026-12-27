import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";
import { longDate } from "@/lib/certificates";
import { letterNumber } from "@/lib/official-letters";
import { bodyLines, hourLabel } from "@/lib/meeting-minutes";
import { DocumentSheet } from "@/components/print/DocumentSheet";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ata de reunião", robots: { index: false, follow: false } };

const UUID = /^[0-9a-f-]{36}$/i;

const CSS = `
  .doc h1 { margin-top: 28px; }
  .meeting { text-align: center; color: #4a5a68; margin-bottom: 20px; }
  .doc h2 { font-size: 11.5pt; font-weight: 700; color: #14507f; margin: 18px 0 4px; break-after: avoid; }
  .doc p { margin: 0 0 10px; text-align: justify; text-indent: 12mm; white-space: pre-line; overflow-wrap: anywhere; orphans: 2; widows: 2; }
  .item { display: flex; gap: 8px; margin: 0 0 8px 6mm; text-align: justify; overflow-wrap: anywhere; }
  .item > span { flex: none; min-width: 14px; }
  .closing { break-inside: avoid; margin-top: 18px; }
  .signs { display: flex; gap: 40px; margin-top: 85px; }
  .signs > div { flex: 1; border-top: 1px solid #1c2733; padding-top: 6px; text-align: center; line-height: 1.4; }
  .doc .accepted { border: 1.5px solid #1b7fc4; border-radius: 4px; padding: 9px 14px; margin-bottom: 16px; text-align: center; text-indent: 0; font-weight: 700; }
`;

// Ata em A4 no papel timbrado.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getStaffSession(["secretaria"]))) redirect("/admin");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const m = await prisma.meetingMinutes.findUnique({ where: { id } });
  if (!m) notFound();

  return (
    <DocumentSheet css={CSS}>
      <h1>Ata nº {letterNumber(m)}</h1>
      <div className="meeting">
        <div>{m.meeting}</div>
        <div>Local: {m.location}</div>
      </div>
      <p>
        No dia {longDate(m.date)}
        {m.startTime && `, às ${hourLabel(m.startTime)}`}, foi realizada a reunião registrada nesta ata, sob a presidência de <strong>{m.president}</strong>, tendo como secretário(a){" "}
        <strong>{m.secretary}</strong>.
      </p>
      <h2>Assuntos tratados e decisões</h2>
      {bodyLines(m.body).map((l, i) =>
        l.marker ? (
          <div key={i} className="item">
            <span>{l.marker}</span>
            <div>{l.text}</div>
          </div>
        ) : (
          <p key={i}>{l.text}</p>
        ),
      )}
      <div className="closing">
        <p className="accepted">Tudo o que consta nesta ata foi lido e aceito pelos presentes nesta reunião.</p>
        <p>
          Nada mais havendo a tratar, a reunião foi encerrada{m.endTime && ` às ${hourLabel(m.endTime)}`}, e eu, {m.secretary}, lavrei a presente ata, que será assinada por mim e por quem
          presidiu a reunião.
        </p>
        <div className="signs">
          <div>
            <strong>{m.president}</strong>
            <div>Presidente da reunião</div>
          </div>
          <div>
            <strong>{m.secretary}</strong>
            <div>Secretário(a) da reunião</div>
          </div>
        </div>
      </div>
    </DocumentSheet>
  );
}

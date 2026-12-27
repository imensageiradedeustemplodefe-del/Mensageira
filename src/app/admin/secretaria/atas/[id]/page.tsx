import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";
import { longDate } from "@/lib/certificates";
import { letterNumber } from "@/lib/official-letters";
import { hourLabel, listItems } from "@/lib/meeting-minutes";
import { DocumentSheet } from "@/components/print/DocumentSheet";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ata de reunião", robots: { index: false, follow: false } };

const UUID = /^[0-9a-f-]{36}$/i;

const CSS = `
  .doc h1 { margin-top: 28px; }
  .meeting { text-align: center; color: #4a5a68; margin-bottom: 20px; }
  .doc h2 { font-size: 11.5pt; font-weight: 700; color: #14507f; margin: 18px 0 4px; break-after: avoid; }
  .doc p { margin: 0 0 10px; text-align: justify; text-indent: 12mm; white-space: pre-line; overflow-wrap: anywhere; orphans: 2; widows: 2; }
  .doc ol { margin: 0 0 10px; padding-left: 26px; list-style: decimal; overflow-wrap: anywhere; }
  .doc li { margin-bottom: 3px; }
  .closing { break-inside: avoid; margin-top: 18px; }
  .signs { display: flex; gap: 40px; margin-top: 85px; }
  .signs > div { flex: 1; border-top: 1px solid #1c2733; padding-top: 6px; text-align: center; line-height: 1.4; }
  .attendees { width: 100%; border-collapse: collapse; margin-top: 6px; }
  .attendees th { background: #14507f; color: #fff; text-align: left; font-size: 10.5pt; padding: 5px 10px; }
  .attendees td { border: 1px solid #9fb0be; height: 9mm; padding: 3px 10px; line-height: 1.3; }
  .attendees tr { break-inside: avoid; }
`;

// Ata em A4 no papel timbrado, com lista de presença para assinar.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getStaffSession(["secretaria"]))) redirect("/admin");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const m = await prisma.meetingMinutes.findUnique({ where: { id } });
  if (!m) notFound();

  const agenda = listItems(m.agenda);
  const decisions = listItems(m.decisions);
  const attendees = listItems(m.attendees);
  const paragraphs = m.body.replace(/\r/g, "").split(/\n\s*\n/).filter((t) => t.trim());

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
        <strong>{m.secretary}</strong>
        {attendees.length > 0 && ", com a presença das pessoas relacionadas ao final"}.
      </p>
      {agenda.length > 0 && (
        <section>
          <h2>Pauta</h2>
          <ol>
            {agenda.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        </section>
      )}
      <section>
        <h2>O que foi tratado</h2>
        {paragraphs.map((t, i) => (
          <p key={i}>{t.trim()}</p>
        ))}
      </section>
      {decisions.length > 0 && (
        <section>
          <h2>Decisões</h2>
          <ol>
            {decisions.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        </section>
      )}
      <div className="closing">
        <p>
          Nada mais havendo a tratar, a reunião foi encerrada{m.endTime && ` às ${hourLabel(m.endTime)}`}, e eu, {m.secretary}, lavrei a presente ata, que, lida e aprovada, será assinada por
          mim e por quem presidiu a reunião{attendees.length > 0 && ", bem como pelos presentes"}.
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
      {attendees.length > 0 && (
        <section>
          <h2 style={{ marginTop: 32 }}>Presentes</h2>
          <table className="attendees">
            <thead>
              <tr>
                <th style={{ width: "48%" }}>Nome</th>
                <th>Assinatura</th>
              </tr>
            </thead>
            <tbody>
              {attendees.map((t, i) => (
                <tr key={i}>
                  <td>{t}</td>
                  <td />
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </DocumentSheet>
  );
}

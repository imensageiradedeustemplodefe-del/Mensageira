import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";
import { LETTER_FOOTER, letterNumber, longDate } from "@/lib/official-letters";
import { CITY } from "@/lib/seo";
import { AutoPrint } from "@/components/print/AutoPrint";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ofício", robots: { index: false, follow: false } };

const UUID = /^[0-9a-f-]{36}$/i;

// Ofício em A4 com o timbre da igreja, pronto para imprimir ou salvar em PDF pelo navegador.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getStaffSession(["secretaria"]))) redirect("/admin");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const letter = await prisma.officialLetter.findUnique({ where: { id } });
  if (!letter) notFound();

  return (
    <div className="letter-print">
      <AutoPrint />
      <style>{`
        @page { size: A4 portrait; margin: 15mm 25mm; }
        body { background: #fff !important; }
        .letter-print { color: #111; background: #fff; font-family: Arial, Helvetica, sans-serif; font-size: 11.5pt; line-height: 1.6; padding: 32px; width: 100%; max-width: 700px; margin: 0 auto; }
        .letter-print table { width: 100%; border-collapse: collapse; }
        .letter-print td { padding: 0; }
        .letter-print .ref { display: flex; justify-content: space-between; gap: 24px; margin-top: 16px; }
        .letter-print .subject { margin: 44px 0; text-align: center; font-weight: 700; }
        .letter-print .to { line-height: 1.4; white-space: pre-line; }
        .letter-print .body { margin-top: 40px; white-space: pre-wrap; text-align: justify; overflow-wrap: anywhere; }
        .letter-print .sign { margin: 80px auto 0; width: 320px; border-top: 1px solid #111; padding-top: 4px; text-align: center; font-weight: 700; break-inside: avoid; }
        .letter-print .foot { margin-top: 48px; font-size: 9.5pt; }
        .letter-print .foot-space { height: 0; }
        @media print {
          .no-print { display: none !important; }
          .letter-print { padding: 0; max-width: none; }
          /* o rodapé se repete em todas as folhas; o tfoot reserva o lugar dele */
          .letter-print .foot { position: fixed; bottom: 0; margin: 0; }
          .letter-print .foot-space { height: 12mm; }
        }
      `}</style>
      <table>
        <tbody>
          <tr>
            <td>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/timbre.jpg" alt="" width={131} height={92} />
              <div className="ref">
                <span>Ofício nº {letterNumber(letter)}</span>
                <span>
                  {CITY}, {longDate(letter.date)}.
                </span>
              </div>
              <div className="subject">{letter.subject}</div>
              <div className="to">
                <strong>{letter.recipient}</strong>
                {letter.recipientRole && `\n${letter.recipientRole}`}
              </div>
              <div className="body">{letter.body}</div>
              <div className="sign">{[letter.signer, letter.signerRole].filter(Boolean).join(" - ")}</div>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td>
              <div className="foot-space" />
            </td>
          </tr>
        </tfoot>
      </table>
      <div className="foot">{LETTER_FOOTER}</div>
    </div>
  );
}

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";
import { letterNumber, longDate } from "@/lib/official-letters";
import { CITY, STATE } from "@/lib/seo";
import { DocumentSheet } from "@/components/print/DocumentSheet";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ofício", robots: { index: false, follow: false } };

const UUID = /^[0-9a-f-]{36}$/i;

/** Saudação e despedida ("Prezado(a) Sr(a),", "Atenciosamente,") ficam sem o recuo dos parágrafos. */
const isShortLine = (t: string) => t.trim().length < 60 && /[,.:]$/.test(t.trim());

const CSS = `
  .ref { display: flex; justify-content: space-between; gap: 24px; margin-top: 30px; }
  .to { margin-top: 30px; padding-left: 12px; border-left: 3px solid #1b7fc4; line-height: 1.45; white-space: pre-line; break-inside: avoid; }
  .doc h1 { margin: 34px 0 26px; }
  .body p { margin: 0 0 12px; text-align: justify; text-indent: 12mm; white-space: pre-line; overflow-wrap: anywhere; orphans: 2; widows: 2; }
  .body p.short { text-indent: 0; text-align: left; }
  .closing { break-inside: avoid; }
  /* espaço em branco para a assinatura à mão ou o selo do gov.br */
  .sign-space { height: 95px; }
  .sign { margin: 0 auto; width: 330px; border-top: 1px solid #1c2733; padding-top: 6px; text-align: center; line-height: 1.4; }
`;

// Ofício em A4 com o timbre da igreja, pronto para imprimir ou salvar em PDF pelo navegador.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getStaffSession(["secretaria"]))) redirect("/admin");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const letter = await prisma.officialLetter.findUnique({ where: { id } });
  if (!letter) notFound();

  // linha em branco separa parágrafos; quebra simples continua no mesmo parágrafo
  const paragraphs = letter.body.replace(/\r/g, "").split(/\n\s*\n/).filter((t) => t.trim());

  const renderParagraph = (t: string, i: number) => (
    <p key={i} className={isShortLine(t) ? "short" : undefined}>
      {t.trim()}
    </p>
  );

  return (
    <DocumentSheet css={CSS}>
      <div className="ref">
        <strong>Ofício nº {letterNumber(letter)}</strong>
        <span>
          {CITY} - {STATE}, {longDate(letter.date)}
        </span>
      </div>
      <div className="to">
        <strong>{letter.recipient}</strong>
        {letter.recipientRole && `\n${letter.recipientRole}`}
      </div>
      <h1>{letter.subject}</h1>
      <div className="body">
        {paragraphs.slice(0, -2).map(renderParagraph)}
        {/* o fim do texto acompanha a assinatura: ela nunca fica sozinha numa folha */}
        <div className="closing">
          {paragraphs.slice(-2).map(renderParagraph)}
          <div className="sign-space" />
          <div className="sign">
            <strong>{letter.signer}</strong>
            {letter.signerRole && <div>{letter.signerRole}</div>}
          </div>
        </div>
      </div>
    </DocumentSheet>
  );
}

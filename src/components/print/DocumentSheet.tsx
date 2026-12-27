import type { ReactNode } from "react";
import { AutoPrint } from "@/components/print/AutoPrint";
import { CHURCH_NAME } from "@/lib/certificates";
import { LETTER_FOOTER } from "@/lib/official-letters";
import { churchJsonLd } from "@/lib/seo";

/** Cabeçalho do papel timbrado: logo, nome da igreja e filete azul e dourado. */
export function Letterhead({ children }: { children?: ReactNode }) {
  return (
    <div className="doc-head">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo-icon.png" alt="" width={84} height={84} />
      <div>
        <div className="doc-church">{CHURCH_NAME}</div>
        {children && <div className="doc-sub">{children}</div>}
      </div>
    </div>
  );
}

/** Logo bem claro no centro da folha, atrás do texto. */
export function Watermark() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="doc-mark" src="/images/logo-icon.png" alt="" />;
}

/** Folha A4 timbrada dos documentos da secretaria. O rodapé se repete em todas as folhas impressas. */
export function DocumentSheet({ subtitle, head = true, css = "", children }: { subtitle?: ReactNode; head?: boolean; css?: string; children: ReactNode }) {
  return (
    <div className="doc">
      <AutoPrint />
      <style>{`
        /* Sem margem em cima e com número de página próprio embaixo, o navegador não imprime
           a data, o título e o endereço do site. As margens da folha são feitas com espaços. */
        @page {
          size: A4 portrait;
          margin: 0 0 ${head ? "10mm" : "0"};
          ${head ? '@bottom-right { content: "Página " counter(page) " de " counter(pages); font: 8pt Arial, Helvetica, sans-serif; color: #4a5a68; padding-right: 22mm; }' : ""}
        }
        html, body { background: #e5e7eb !important; }
        .doc { color: #1c2733; background: #fff; font-family: Arial, Helvetica, sans-serif; font-size: 11.5pt; line-height: 1.6; width: 100%; max-width: 794px; padding: 53px 83px 38px; margin: 24px auto; box-shadow: 0 4px 24px rgba(0,0,0,.18); print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        .doc { position: relative; isolation: isolate; }
        .doc-mark { position: absolute; z-index: -1; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 125mm; max-width: 80%; opacity: .09; pointer-events: none; }
        .doc-layout { width: 100%; border-collapse: collapse; }
        .doc-layout > thead > tr > td, .doc-layout > tbody > tr > td, .doc-layout > tfoot > tr > td { padding: 0; }
        .doc-head { display: flex; align-items: center; gap: 18px; padding-bottom: 12px; border-bottom: 3px solid #1b7fc4; position: relative; }
        .doc-head::after { content: ""; position: absolute; left: 0; right: 0; bottom: -7px; border-bottom: 1.5px solid #d9a93f; }
        .doc-church { font-size: 16pt; font-weight: 700; line-height: 1.25; color: #14507f; }
        .doc-sub { font-size: 10.5pt; color: #4a5a68; margin-top: 2px; }
        .doc h1 { font-size: 14pt; font-weight: 700; text-align: center; line-height: 1.35; margin: 0; }
        .doc-foot { margin-top: 40px; padding-top: 6px; border-top: 1px solid #d9a93f; text-align: center; font-size: 9pt; line-height: 1.45; color: #4a5a68; }
        @media (max-width: 640px) { .doc { padding: 24px 20px; margin: 0; } }
        @media print {
          html, body { background: #fff !important; }
          .no-print { display: none !important; }
          .doc { max-width: none; padding: 0 22mm; margin: 0; box-shadow: none; }
          /* fixa = se repete em todas as folhas */
          .doc > .doc-mark { position: fixed; }
          /* em cada folha, o thead faz a margem de cima e o tfoot reserva o lugar do rodapé fixo */
          .doc-foot { position: fixed; bottom: 0; left: 22mm; right: 22mm; margin: 0; }
          .doc-space { height: 17mm; }
          .doc-top { height: 14mm; }
        }
        ${css}
      `}</style>
      {head && <Watermark />}
      <table className="doc-layout">
        <thead>
          <tr>
            <td>
              <div className="doc-top" />
            </td>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              {head && <Letterhead>{subtitle}</Letterhead>}
              {children}
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td>
              <div className="doc-space" />
            </td>
          </tr>
        </tfoot>
      </table>
      {head && (
        <div className="doc-foot">
          {LETTER_FOOTER}
          <br />
          {churchJsonLd.email}
        </div>
      )}
    </div>
  );
}

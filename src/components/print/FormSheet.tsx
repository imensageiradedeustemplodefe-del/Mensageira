import type { ReactNode } from "react";
import { AutoPrint } from "@/components/print/AutoPrint";

/** Folha A4 das fichas da igreja: logo e nome no topo, conteúdo embaixo. */
export function FormSheet({ children }: { children: ReactNode }) {
  return (
    <div className="form-print">
      <AutoPrint />
      <style>{`
        @page { size: A4 portrait; margin: 12mm 22mm; }
        body { background: #fff !important; }
        .form-print { color: #111; background: #fff; font-family: Arial, Helvetica, sans-serif; font-size: 11.5pt; line-height: 1.45; padding: 24px; width: 100%; max-width: 700px; margin: 0 auto; }
        .form-print .head { text-align: center; font-weight: 700; font-size: 13pt; margin-bottom: 16px; }
        .form-print .head img { display: block; margin: 0 auto 4px; }
        .form-print h2 { font-size: 11.5pt; font-weight: 700; margin: 24px 0 8px; }
        .form-print .options { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; }
        .form-print table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        .form-print th, .form-print td { border: 1px solid #111; height: 7.3mm; padding: 0 6px; }
        .form-print .sign { margin-top: 20px; text-align: center; font-weight: 700; }
        @media print { .no-print { display: none !important; } .form-print { padding: 0; max-width: none; } }
      `}</style>
      <div className="head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/timbre.jpg" alt="" width={100} height={70} />
        <div>Igreja Mensageira de Deus</div>
        <div>Templo de Fé</div>
      </div>
      {children}
    </div>
  );
}

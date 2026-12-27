import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth";
import { DocumentSheet } from "@/components/print/DocumentSheet";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ficha de doações", robots: { index: false, follow: false } };

const ROWS = 22;

const CSS = `
  .doc h1 { margin-top: 24px; }
  .text { margin: 6px 0 14px; text-align: center; line-height: 1.45; }
  .donations { width: 100%; border-collapse: collapse; }
  .donations th { background: #14507f; color: #fff; text-align: left; font-size: 11pt; font-weight: 700; padding: 5px 10px; }
  .donations td { border: 1px solid #9fb0be; height: 7.8mm; padding: 0 6px; }
  .donations .n { text-align: center; font-size: 9pt; color: #4a5a68; }
  .sign { margin-top: 16px; text-align: center; font-weight: 700; }
`;

// Lista em branco para anotar doações; o nome da ação, o texto e quem assina vêm do formulário do painel.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!(await getStaffSession(["secretaria"]))) redirect("/admin");
  const q = await searchParams;
  const get = (k: string) => (typeof q[k] === "string" ? q[k].slice(0, 500) : "");
  return (
    <DocumentSheet css={CSS}>
      <h1>{get("acao")}</h1>
      <p className="text">{get("texto").replace(/^./, (c) => c.toUpperCase())}</p>
      <table className="donations">
        <thead>
          <tr>
            <th style={{ width: 34 }}>Nº</th>
            <th style={{ width: "52%" }}>Nome</th>
            <th>Valor ou produto doado</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: ROWS }, (_, i) => (
            <tr key={i}>
              <td className="n">{i + 1}</td>
              <td />
              <td />
            </tr>
          ))}
        </tbody>
      </table>
      <div className="sign">{get("assina")}</div>
    </DocumentSheet>
  );
}

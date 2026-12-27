import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth";
import { FormSheet } from "@/components/print/FormSheet";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ficha de doações", robots: { index: false, follow: false } };

const ROWS = 24;

// Lista em branco para anotar doações; o nome da ação, o texto e quem assina vêm do formulário do painel.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!(await getStaffSession(["secretaria"]))) redirect("/admin");
  const q = await searchParams;
  const get = (k: string) => (typeof q[k] === "string" ? q[k].slice(0, 500) : "");
  return (
    <FormSheet>
      <p style={{ textAlign: "justify" }}>
        <strong>{get("acao")}</strong>
        {get("acao") && get("texto") && ", "}
        {get("texto")}
      </p>
      <table>
        <thead>
          <tr>
            <th style={{ width: "53%" }}>NOME</th>
            <th>VALOR ou DOAÇÃO PRODUTO</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: ROWS }, (_, i) => (
            <tr key={i}>
              <td />
              <td />
            </tr>
          ))}
        </tbody>
      </table>
      <div className="sign">{get("assina")}</div>
    </FormSheet>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth";
import { FormSheet } from "@/components/print/FormSheet";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ficha de visitante", robots: { index: false, follow: false } };

const QUESTIONS = [
  { title: "Como você chegou até aqui?", options: ["Através de um convite", "Através das mídias sociais", "Através do comentário de um amigo", "Passou na frente e quis conhecer"] },
  { title: "Precisa de ajuda?", options: ["Para oração", "Visita", "Família", "Profissional", "Saúde"] },
];

export default async function Page() {
  if (!(await getStaffSession(["secretaria"]))) redirect("/admin");
  return (
    <FormSheet>
      {QUESTIONS.map((q) => (
        <section key={q.title}>
          <h2>{q.title}</h2>
          <div className="options">
            {q.options.map((o) => (
              <div key={o}>(&nbsp;&nbsp;&nbsp;) {o}</div>
            ))}
          </div>
        </section>
      ))}
      <p style={{ marginTop: 32, fontWeight: 700 }}>MUITO OBRIGADO POR VISITAR-NOS! DEUS ABENÇOE SUA VIDA!</p>
    </FormSheet>
  );
}

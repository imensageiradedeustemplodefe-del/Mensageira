import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth";
import { DocumentSheet, Letterhead, Watermark } from "@/components/print/DocumentSheet";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ficha de visitante", robots: { index: false, follow: false } };

const QUESTIONS = [
  { title: "Como você chegou até aqui?", options: ["Através de um convite", "Através das mídias sociais", "Através do comentário de um amigo", "Passou na frente e quis conhecer"] },
  { title: "Precisa de ajuda?", options: ["Para oração", "Visita", "Família", "Profissional", "Saúde"] },
];

const CSS = `
  .card { height: 126mm; position: relative; overflow: hidden; break-inside: avoid; }
  .card .doc-mark { width: 85mm; top: 24mm; transform: translateX(-50%); }
  .card + .card .doc-mark { top: 33mm; }
  .card + .card { border-top: 1px dashed #8a99a6; padding-top: 9mm; }
  .card h2 { font-size: 12pt; font-weight: 700; color: #14507f; margin: 22px 0 8px; }
  .options { display: grid; grid-template-columns: 1fr 1fr; gap: 9px 20px; font-size: 11pt; line-height: 1.35; }
  .options > div { display: flex; align-items: center; gap: 9px; }
  .box { flex: none; width: 14px; height: 14px; border: 1.5px solid #1c2733; border-radius: 2px; }
  .thanks { margin: 26px 0 0; text-align: center; font-weight: 700; }
  @media print { .doc .doc-space { height: 0; } }
`;

// Duas fichas por folha, para cortar ao meio.
export default async function Page() {
  if (!(await getStaffSession(["secretaria"]))) redirect("/admin");
  return (
    <DocumentSheet head={false} css={CSS}>
      {[1, 2].map((copy) => (
        <div key={copy} className="card">
          <Watermark />
          <Letterhead>Ficha de visitante</Letterhead>
          {QUESTIONS.map((q) => (
            <section key={q.title}>
              <h2>{q.title}</h2>
              <div className="options">
                {q.options.map((o) => (
                  <div key={o}>
                    <span className="box" /> {o}
                  </div>
                ))}
              </div>
            </section>
          ))}
          <p className="thanks">Muito obrigado por visitar-nos! Deus abençoe sua vida!</p>
        </div>
      ))}
    </DocumentSheet>
  );
}

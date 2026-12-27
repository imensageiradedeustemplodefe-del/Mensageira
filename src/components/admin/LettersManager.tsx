"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Copy, FileText, Loader2, Pencil, Plus, Printer, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/fetcher";
import { useToast } from "@/hooks/use-toast";
import { PrintForms } from "@/components/admin/PrintForms";
import { DEFAULT_SIGNER, LETTER_TEMPLATES, letterNumber, longDate, pendingBlanks, type LetterFields } from "@/lib/official-letters";

interface LetterRow extends LetterFields {
  id: string;
  year: number;
  number: number;
}
type Editor = { row: LetterRow | null; form: LetterFields };

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
const message = (err: unknown) => (err instanceof Error ? err.message : String(err));
const fieldsOf = (r: LetterRow): LetterFields => ({
  date: r.date,
  recipient: r.recipient,
  recipient_role: r.recipient_role,
  subject: r.subject,
  body: r.body,
  signer: r.signer,
  signer_role: r.signer_role,
});

const REQUIRED: [keyof LetterFields, string][] = [
  ["date", "Data"],
  ["recipient", "Destinatário"],
  ["subject", "Assunto"],
  ["body", "Texto"],
  ["signer", "Quem assina"],
];

export function LettersManager() {
  const [rows, setRows] = useState<LetterRow[] | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const load = () =>
    api<LetterRow[]>("/api/admin/letters")
      .then(setRows)
      .catch((err) => toast({ title: "Erro ao carregar ofícios", description: message(err), variant: "destructive" }));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (rows ?? []).filter((r) => !q || `${letterNumber(r)} ${r.recipient} ${r.recipient_role} ${r.subject}`.toLowerCase().includes(q));
  }, [rows, search]);

  const set = (k: keyof LetterFields, v: string) => setEditor((e) => e && { ...e, form: { ...e.form, [k]: v } });

  const save = async (print: boolean) => {
    if (!editor) return;
    const { row, form } = editor;
    const missing = REQUIRED.find(([k]) => !form[k].trim());
    if (missing) {
      toast({ title: `Preencha: ${missing[1]}`, variant: "destructive" });
      return;
    }
    const blanks = pendingBlanks(form);
    if (blanks.length > 0 && !confirm(`Ainda falta trocar no texto: ${blanks.join(", ")}. Salvar assim mesmo?`)) return;
    // abre a aba antes do await para o navegador não bloquear como pop-up
    const win = print ? window.open("about:blank", "_blank") : null;
    setSaving(true);
    try {
      const saved = row
        ? await api<LetterRow>(`/api/admin/letters/${row.id}`, { method: "PATCH", json: form })
        : await api<LetterRow>("/api/admin/letters", { method: "POST", json: form });
      toast({ title: `Ofício nº ${letterNumber(saved)} salvo` });
      if (win) win.location.href = `/admin/secretaria/oficios/${saved.id}`;
      setEditor(null);
      load();
    } catch (err) {
      win?.close();
      toast({ title: "Não foi possível salvar", description: message(err), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (r: LetterRow) => {
    if (!confirm(`Excluir o ofício nº ${letterNumber(r)}, para ${r.recipient}?`)) return;
    try {
      await api(`/api/admin/letters/${r.id}`, { method: "DELETE" });
      load();
    } catch (err) {
      toast({ title: "Não foi possível excluir", description: message(err), variant: "destructive" });
    }
  };

  if (editor) {
    const field = (k: keyof LetterFields, label: string, props?: React.ComponentProps<typeof Input>) => (
      <div>
        <Label htmlFor={`letter-${k}`}>{label}</Label>
        <Input id={`letter-${k}`} value={editor.form[k]} onChange={(e) => set(k, e.target.value)} {...props} />
      </div>
    );
    return (
      <div className="space-y-4 max-w-3xl">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="gap-1" disabled={saving} onClick={() => setEditor(null)}>
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Button>
          <h2 className="font-semibold truncate">{editor.row ? `Ofício nº ${letterNumber(editor.row)}` : "Novo ofício"}</h2>
        </div>
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="sm:w-48">{field("date", "Data *", { type: "date" })}</div>
            {field("recipient", "Destinatário *", { placeholder: "Ex.: À Direção da Escola..., ou nome da empresa", maxLength: 200 })}
            <div>
              <Label htmlFor="letter-recipient_role">Cargo, endereço, telefone ou CNPJ do destinatário</Label>
              <Textarea id="letter-recipient_role" rows={3} maxLength={300} value={editor.form.recipient_role} onChange={(e) => set("recipient_role", e.target.value)} />
            </div>
            {field("subject", "Assunto *", { maxLength: 300 })}
            <div>
              <Label htmlFor="letter-body">Texto *</Label>
              <Textarea id="letter-body" rows={14} maxLength={20_000} value={editor.form.body} onChange={(e) => set("body", e.target.value)} />
              <p className="text-xs text-muted-foreground mt-1">Troque o que estiver entre [colchetes]. O timbre, o número e a assinatura entram sozinhos na impressão.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {field("signer", "Quem assina *", { maxLength: 200 })}
              {field("signer_role", "Cargo de quem assina", { maxLength: 200 })}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={() => save(true)} disabled={saving} className="gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />} Salvar e imprimir / PDF
              </Button>
              <Button variant="outline" onClick={() => save(false)} disabled={saving}>
                Só salvar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-medium text-muted-foreground mb-2">Novo ofício</h3>
        <div className="flex flex-wrap gap-2">
          {LETTER_TEMPLATES.map((t) => (
            <Button
              key={t.id}
              variant="outline"
              className="gap-2"
              onClick={() => setEditor({ row: null, form: { date: today(), recipient: "", recipient_role: "", subject: t.subject, body: t.body, ...DEFAULT_SIGNER } })}
            >
              <Plus className="w-4 h-4 text-primary" /> {t.name}
            </Button>
          ))}
        </div>
      </div>

      <PrintForms />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
        <h3 className="font-semibold flex items-center gap-2">
          <FileText className="w-4 h-4" /> Ofícios {rows && <span className="text-muted-foreground font-normal">({rows.length})</span>}
        </h3>
        <div className="relative sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar por número, nome ou assunto" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>

      {!rows ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">{rows.length === 0 ? "Nenhum ofício ainda." : "Nenhum ofício encontrado."}</CardContent>
        </Card>
      ) : (
        <div className="grid gap-2">
          {filtered.map((r) => (
            <Card key={r.id}>
              <CardContent className="p-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                <div className="min-w-0 flex-1 basis-52">
                  <div className="font-semibold truncate">
                    Nº {letterNumber(r)} · {r.subject}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {r.recipient} · {longDate(r.date)}
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button asChild variant="ghost" size="icon">
                    <a href={`/admin/secretaria/oficios/${r.id}`} target="_blank" rel="noopener noreferrer" aria-label="Imprimir / PDF" title="Imprimir / PDF">
                      <Printer className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setEditor({ row: r, form: fieldsOf(r) })} aria-label="Editar" title="Editar">
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setEditor({ row: null, form: { ...fieldsOf(r), date: today() } })}
                    aria-label="Duplicar"
                    title="Duplicar (recebe um número novo)"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => remove(r)} aria-label="Excluir" title="Excluir" className="text-destructive hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

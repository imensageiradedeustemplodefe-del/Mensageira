"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Loader2, NotebookPen, Pencil, Plus, Printer, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/fetcher";
import { useToast } from "@/hooks/use-toast";
import { CHURCH_NAME, longDate } from "@/lib/certificates";
import { DEFAULT_SIGNER, letterNumber } from "@/lib/official-letters";
import { MEETING_SUGGESTIONS, type MinutesFields } from "@/lib/meeting-minutes";

interface MinutesRow extends MinutesFields {
  id: string;
  year: number;
  number: number;
}
type Editor = { row: MinutesRow | null; form: MinutesFields };

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

const emptyForm = (): MinutesFields => ({
  meeting: "",
  date: new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }),
  start_time: "",
  end_time: "",
  location: CHURCH_NAME,
  president: `${DEFAULT_SIGNER.signer_role} ${DEFAULT_SIGNER.signer}`,
  secretary: "",
  attendees: "",
  agenda: "",
  body: "",
  decisions: "",
});
const fieldsOf = (r: MinutesRow) => Object.fromEntries(Object.keys(emptyForm()).map((k) => [k, r[k as keyof MinutesFields]])) as unknown as MinutesFields;

const REQUIRED: [keyof MinutesFields, string][] = [
  ["meeting", "Reunião"],
  ["date", "Data"],
  ["location", "Local"],
  ["president", "Quem presidiu"],
  ["secretary", "Quem secretariou"],
  ["body", "O que foi tratado"],
];

export function MinutesManager() {
  const [rows, setRows] = useState<MinutesRow[] | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const load = () =>
    api<MinutesRow[]>("/api/admin/minutes")
      .then(setRows)
      .catch((err) => toast({ title: "Erro ao carregar atas", description: message(err), variant: "destructive" }));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ata costuma ser digitada durante a reunião: avisa antes de fechar a página sem salvar
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (rows ?? []).filter((r) => !q || [letterNumber(r), r.meeting, r.agenda, r.body, r.decisions, r.attendees].join(" ").toLowerCase().includes(q));
  }, [rows, search]);

  const open = (next: Editor | null) => {
    setDirty(false);
    setEditor(next);
  };
  const set = (k: keyof MinutesFields, v: string) => {
    setDirty(true);
    setEditor((e) => e && { ...e, form: { ...e.form, [k]: v } });
  };

  const save = async (print: boolean) => {
    if (!editor) return;
    const { row, form } = editor;
    const missing = REQUIRED.find(([k]) => !form[k].trim());
    if (missing) {
      toast({ title: `Preencha: ${missing[1]}`, variant: "destructive" });
      return;
    }
    // abre a aba antes do await para o navegador não bloquear como pop-up
    const win = print ? window.open("about:blank", "_blank") : null;
    setSaving(true);
    try {
      const saved = row
        ? await api<MinutesRow>(`/api/admin/minutes/${row.id}`, { method: "PATCH", json: form })
        : await api<MinutesRow>("/api/admin/minutes", { method: "POST", json: form });
      toast({ title: `Ata nº ${letterNumber(saved)} salva` });
      if (win) win.location.href = `/admin/secretaria/atas/${saved.id}`;
      open(null);
      load();
    } catch (err) {
      win?.close();
      toast({ title: "Não foi possível salvar", description: message(err), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (r: MinutesRow) => {
    if (!confirm(`Excluir a ata nº ${letterNumber(r)} (${r.meeting})? Não dá para desfazer.`)) return;
    try {
      await api(`/api/admin/minutes/${r.id}`, { method: "DELETE" });
      load();
    } catch (err) {
      toast({ title: "Não foi possível excluir", description: message(err), variant: "destructive" });
    }
  };

  if (editor) {
    const field = (k: keyof MinutesFields, label: string, props?: React.ComponentProps<typeof Input>) => (
      <div>
        <Label htmlFor={`minutes-${k}`}>{label}</Label>
        <Input id={`minutes-${k}`} value={editor.form[k]} onChange={(e) => set(k, e.target.value)} {...props} />
      </div>
    );
    const area = (k: keyof MinutesFields, label: string, rowsCount: number, maxLength: number, placeholder?: string) => (
      <div>
        <Label htmlFor={`minutes-${k}`}>{label}</Label>
        <Textarea id={`minutes-${k}`} rows={rowsCount} maxLength={maxLength} placeholder={placeholder} value={editor.form[k]} onChange={(e) => set(k, e.target.value)} />
      </div>
    );
    return (
      <div className="space-y-4 max-w-3xl">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1"
            disabled={saving}
            onClick={() => {
              if (!dirty || confirm("Há mudanças que não foram salvas nesta ata. Sair sem salvar?")) open(null);
            }}
          >
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Button>
          <h2 className="font-semibold truncate">{editor.row ? `Ata nº ${letterNumber(editor.row)}` : "Nova ata"}</h2>
        </div>
        <Card>
          <CardContent className="p-4 space-y-3">
            {field("meeting", "Reunião *", { list: "minutes-meetings", placeholder: "Ex.: Reunião da Diretoria", maxLength: 200 })}
            <datalist id="minutes-meetings">
              {MEETING_SUGGESTIONS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="col-span-2 sm:col-span-1">{field("date", "Data *", { type: "date" })}</div>
              {field("start_time", "Início", { type: "time" })}
              {field("end_time", "Término", { type: "time" })}
            </div>
            {field("location", "Local *", { maxLength: 300 })}
            <div className="grid sm:grid-cols-2 gap-3">
              {field("president", "Quem presidiu *", { maxLength: 200 })}
              {field("secretary", "Quem secretariou *", { maxLength: 200 })}
            </div>
            {area("attendees", "Presentes (um nome por linha)", 5, 10_000)}
            {area("agenda", "Pauta (um assunto por linha)", 4, 10_000)}
            {area("body", "O que foi tratado *", 12, 50_000, "Escreva o que aconteceu na reunião. Deixe uma linha em branco entre os parágrafos.")}
            {area("decisions", "Decisões (uma por linha)", 4, 20_000)}
            <p className="text-xs text-muted-foreground">A abertura, o encerramento, os campos de assinatura e a lista de presença entram sozinhos na impressão.</p>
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <Button className="gap-2" onClick={() => open({ row: null, form: emptyForm() })}>
          <Plus className="w-4 h-4" /> Nova ata
        </Button>
        <div className="relative sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar por assunto, nome ou número" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>

      {!rows ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">{rows.length === 0 ? "Nenhuma ata ainda." : "Nenhuma ata encontrada."}</CardContent>
        </Card>
      ) : (
        <div className="grid gap-2">
          {filtered.map((r) => (
            <Card key={r.id}>
              <CardContent className="p-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                <NotebookPen className="w-5 h-5 text-primary shrink-0" />
                <div className="min-w-0 flex-1 basis-52">
                  <div className="font-semibold truncate">
                    Nº {letterNumber(r)} · {r.meeting}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">{longDate(r.date)}</div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button asChild variant="ghost" size="icon">
                    <a href={`/admin/secretaria/atas/${r.id}`} target="_blank" rel="noopener noreferrer" aria-label="Imprimir / PDF" title="Imprimir / PDF">
                      <Printer className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => open({ row: r, form: fieldsOf(r) })} aria-label="Editar" title="Editar">
                    <Pencil className="w-4 h-4" />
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

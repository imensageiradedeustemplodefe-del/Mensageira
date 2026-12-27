"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CalendarPlus, ChevronLeft, ChevronRight, Copy, Loader2, Plus, Printer, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/fetcher";
import { useToast } from "@/hooks/use-toast";
import {
  addMissingRows,
  clashingNames,
  dayLabel,
  monthLabel,
  ROSTER_KINDS,
  ROSTERS,
  rosterText,
  shiftMonth,
  type RosterKind,
  type RosterRow,
} from "@/lib/duty-rosters";

type MonthData = Record<RosterKind, RosterRow[] | null> & { events: RosterRow[] };
type State = { month: string; rows: Record<RosterKind, RosterRow[]>; dirty: Record<RosterKind, boolean>; events: RosterRow[] };

const currentMonth = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }).slice(0, 7);
const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

export function RostersManager() {
  const [month, setMonth] = useState(currentMonth);
  const [kind, setKind] = useState<RosterKind>("palavra");
  const [state, setState] = useState<State | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let alive = true;
    api<MonthData>(`/api/admin/rosters?month=${month}`)
      .then((d) => {
        if (!alive) return;
        // escala ainda não salva começa com os cultos do mês
        setState({ month, events: d.events, rows: { palavra: d.palavra ?? d.events, recepcao: d.recepcao ?? d.events }, dirty: { palavra: false, recepcao: false } });
      })
      .catch((err) => {
        if (!alive) return;
        setFailed(true);
        toast({ title: "Erro ao carregar a escala", description: message(err), variant: "destructive" });
      });
    return () => {
      alive = false;
    };
  }, [month, toast]);

  const dirty = !!state && (state.dirty.palavra || state.dirty.recepcao);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const goTo = (next: string) => {
    if (dirty && !confirm("Há mudanças que não foram salvas neste mês. Sair sem salvar?")) return;
    setState(null);
    setFailed(false);
    setMonth(next);
  };

  const ready = state?.month === month ? state : null;
  const rows = ready?.rows[kind] ?? [];
  const other = ready?.rows[kind === "palavra" ? "recepcao" : "palavra"] ?? [];
  const setRows = (update: (rows: RosterRow[]) => RosterRow[]) =>
    setState((s) => s && { ...s, rows: { ...s.rows, [kind]: update(s.rows[kind]) }, dirty: { ...s.dirty, [kind]: true } });
  const setRow = (i: number, patch: Partial<RosterRow>) => setRows((all) => all.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const save = async (print: boolean) => {
    if (rows.some((r) => !r.title.trim() || !r.date.startsWith(month))) {
      toast({ title: "Confira as linhas", description: `Cada linha precisa de uma data de ${monthLabel(month)} e do nome do culto.`, variant: "destructive" });
      return;
    }
    // abre a aba antes do await para o navegador não bloquear como pop-up
    const win = print ? window.open("about:blank", "_blank") : null;
    setSaving(true);
    try {
      const saved = await api<{ rows: RosterRow[] }>("/api/admin/rosters", { method: "PUT", json: { kind, month, rows } });
      setState((s) => s && { ...s, rows: { ...s.rows, [kind]: saved.rows }, dirty: { ...s.dirty, [kind]: false } });
      toast({ title: "Escala salva" });
      if (win) win.location.href = `/admin/secretaria/escalas/${kind}/${month}`;
    } catch (err) {
      win?.close();
      toast({ title: "Não foi possível salvar", description: message(err), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(rosterText(kind, month, rows));
      toast({ title: "Escala copiada", description: "É só colar no WhatsApp." });
    } catch {
      toast({ title: "Não foi possível copiar", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Tabs value={kind} onValueChange={(v) => setKind(v as RosterKind)}>
          <TabsList>
            {ROSTER_KINDS.map((k) => (
              <TabsTrigger key={k} value={k} disabled={saving}>
                {ROSTERS[k].title}
                {ready?.dirty[k] && <span title="Mudanças não salvas">&nbsp;•</span>}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="Mês anterior" disabled={saving} onClick={() => goTo(shiftMonth(month, -1))}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="min-w-40 text-center font-semibold">{monthLabel(month)}</span>
          <Button variant="outline" size="icon" aria-label="Próximo mês" disabled={saving} onClick={() => goTo(shiftMonth(month, 1))}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {!ready ? (
        failed ? (
          <p className="py-8 text-center text-muted-foreground">Não foi possível carregar este mês. Atualize a página e tente de novo.</p>
        ) : (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        )
      ) : (
        <>
          <Card>
            <CardContent className="p-3 sm:p-4 divide-y">
              {rows.length === 0 && <p className="py-6 text-center text-muted-foreground">Nenhum culto neste mês. Use “Adicionar dia”.</p>}
              {rows.map((r, i) => {
                const clash = clashingNames(r, other);
                return (
                  <div key={i} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="grid grid-cols-[1fr_1fr_auto] lg:grid-cols-[150px_110px_minmax(0,1fr)_minmax(0,1fr)_auto] gap-2 items-center">
                      <Input
                        type="date"
                        aria-label="Data"
                        value={r.date}
                        min={`${month}-01`}
                        max={new Date(Date.parse(`${shiftMonth(month, 1)}-01`) - 86_400_000).toISOString().slice(0, 10)}
                        onChange={(e) => setRow(i, { date: e.target.value })}
                      />
                      <Input type="time" aria-label="Horário" value={r.time} onChange={(e) => setRow(i, { time: e.target.value })} />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive lg:order-last"
                        aria-label="Remover linha"
                        title="Remover linha"
                        onClick={() => setRows((all) => all.filter((_, j) => j !== i))}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Input
                        className="col-span-3 lg:col-span-1"
                        aria-label="Culto"
                        placeholder="Nome do culto"
                        maxLength={200}
                        value={r.title}
                        onChange={(e) => setRow(i, { title: e.target.value })}
                      />
                      <Input
                        className="col-span-3 lg:col-span-1 font-semibold"
                        aria-label={ROSTERS[kind].column}
                        placeholder={ROSTERS[kind].placeholder}
                        maxLength={500}
                        value={r.names}
                        onChange={(e) => setRow(i, { names: e.target.value })}
                      />
                    </div>
                    {clash.length > 0 && (
                      <p className="flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        {clash.join(", ")} também está na outra escala em {dayLabel(r.date)}.
                      </p>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2" disabled={saving} onClick={() => setRows((all) => [...all, { date: `${month}-01`, time: "", title: "", names: "" }])}>
              <Plus className="w-4 h-4" /> Adicionar dia
            </Button>
            <Button variant="outline" className="gap-2" disabled={saving} onClick={() => setRows((all) => addMissingRows(all, ready.events))}>
              <CalendarPlus className="w-4 h-4" /> Puxar cultos do mês
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button className="gap-2" disabled={saving} onClick={() => save(false)}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Salvar
            </Button>
            <Button variant="outline" className="gap-2" disabled={saving} onClick={() => save(true)}>
              <Printer className="w-4 h-4" /> Salvar e imprimir / PDF
            </Button>
            <Button variant="outline" className="gap-2" onClick={copy}>
              <Copy className="w-4 h-4" /> Copiar para o WhatsApp
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

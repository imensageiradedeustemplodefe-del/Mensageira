"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/** Fichas em branco para imprimir (não ficam salvas no sistema). */
export function PrintForms() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    acao: "Ação solidária de Páscoa",
    texto: "estamos arrecadando doações em dinheiro ou doces para confecção de cestas de Páscoa para nossas crianças.",
    assina: "Vera Lucia da Silva Radaelli - Pastora",
  });
  const set = (k: keyof typeof form, v: string) => setForm((s) => ({ ...s, [k]: v }));

  return (
    <div>
      <h3 className="text-sm font-medium text-muted-foreground mb-2">Fichas para imprimir</h3>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" className="gap-2">
          <a href="/admin/secretaria/fichas/visitante" target="_blank" rel="noopener noreferrer">
            <Printer className="w-4 h-4 text-primary" /> Ficha de visitante
          </a>
        </Button>
        <Button variant="outline" className="gap-2" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <Printer className="w-4 h-4 text-primary" /> Ficha de doações
        </Button>
      </div>
      {open && (
        <Card className="mt-3 max-w-3xl">
          <CardContent className="p-4 space-y-3">
            <div>
              <Label htmlFor="form-acao">Nome da ação</Label>
              <Input id="form-acao" maxLength={200} value={form.acao} onChange={(e) => set("acao", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="form-texto">Texto</Label>
              <Textarea id="form-texto" rows={3} maxLength={500} value={form.texto} onChange={(e) => set("texto", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="form-assina">Quem assina</Label>
              <Input id="form-assina" maxLength={200} value={form.assina} onChange={(e) => set("assina", e.target.value)} />
            </div>
            <Button asChild className="gap-2">
              <a href={`/admin/secretaria/fichas/doacoes?${new URLSearchParams(form)}`} target="_blank" rel="noopener noreferrer">
                <Printer className="w-4 h-4" /> Imprimir / PDF
              </a>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

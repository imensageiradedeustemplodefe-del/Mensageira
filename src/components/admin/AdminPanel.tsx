"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import DashboardStats from "@/components/admin/DashboardStats";
import { TestimoniesManager } from "@/components/admin/TestimoniesManager";
import { GoogleDriveManager } from "@/components/admin/GoogleDriveManager";
import { MediaManager } from "@/components/admin/MediaManager";
import PrayerRequestsManager from "@/components/admin/PrayerRequestsManager";
import { ContactMessagesManager } from "@/components/admin/ContactMessagesManager";
import EventsManager from "@/components/admin/EventsManager";
import { RegistrationsOverview } from "@/components/admin/RegistrationsOverview";
import EventTemplatesManager from "@/components/admin/EventTemplatesManager";
import LiveStreamsManager from "@/components/admin/LiveStreamsManager";
import { CustomNotificationsManager } from "@/components/admin/CustomNotificationsManager";
import { SiteSettingsManager } from "@/components/admin/SiteSettingsManager";
import { MembersManager } from "@/components/admin/MembersManager";
import { CertificatesManager } from "@/components/admin/CertificatesManager";
import { RostersManager } from "@/components/admin/RostersManager";
import { LettersManager } from "@/components/admin/LettersManager";
import { MinutesManager } from "@/components/admin/MinutesManager";
import { UsersManager } from "@/components/admin/UsersManager";
import { ArtHub } from "@/components/admin/art/ArtHub";
import { ChangePasswordDialog } from "@/components/admin/ChangePasswordDialog";
import { canSeeTab, homeTab, ROLE_LABELS, type StaffRole } from "@/lib/roles";

const TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  testimonies: "Gerenciar Testemunhos",
  drive: "Integração Google Drive",
  media: "Biblioteca de Mídia",
  events: "Gerenciar Eventos",
  registrations: "Inscrições",
  templates: "Modelos de Eventos",
  prayers: "Pedidos de Oração",
  contact: "Mensagens de Contato",
  live: "Transmissões ao Vivo",
  notifications: "Notificações Personalizadas",
  members: "Membros",
  certificates: "Certificados",
  rosters: "Escalas",
  letters: "Ofícios",
  minutes: "Atas",
  users: "Usuários",
  art: "Artes para as redes",
  settings: "Configurações do Site",
};

const DESCRIPTIONS: Record<string, string> = {
  dashboard: "Visão geral das atividades e estatísticas",
  testimonies: "Aprove e gerencie os testemunhos recebidos",
  drive: "Sincronize fotos automaticamente do Google Drive",
  media: "Gerencie vídeos, áudios e músicas",
  events: "Crie e publique eventos da igreja",
  registrations: "Inscritos dos eventos, com listas para baixar em Excel ou PDF",
  templates: "Crie modelos reutilizáveis para eventos",
  prayers: "Gerencie os pedidos de oração recebidos",
  contact: "Mensagens enviadas pelo formulário da página Contato",
  live: "Configure transmissões ao vivo",
  notifications: "Envie notificações personalizadas aos usuários",
  members: "Cadastro de membros, quem trabalha na obra, grupos e carteirinhas",
  certificates: "Emita certificados e imprima ou salve em PDF",
  rosters: "Quem prega e quem recebe em cada culto do mês",
  letters: "Escreva, numere e imprima os ofícios, e imprima as fichas da igreja",
  minutes: "Registre o que foi tratado e decidido nas reuniões",
  users: "Quem entra no painel e o que cada um pode acessar",
  art: "Artes, carrosséis, publicação no Facebook e no Instagram, calendário de posts e o guia da identidade visual da igreja",
  settings: "Textos, contatos, horários e integrações",
};

export interface PanelUser {
  id: string;
  role: StaffRole;
  name: string;
  username: string;
}

export function AdminPanel({ user }: { user: PanelUser }) {
  const [activeTab, setActiveTab] = useState(() => homeTab(user.role));
  const [passwordOpen, setPasswordOpen] = useState(false);
  // link de notificação: /admin?tab=registrations&event=...
  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab && tab in TITLES && canSeeTab(user.role, tab)) setActiveTab(tab);
  }, [user.role]);
  const show = (tab: string) => activeTab === tab && canSeeTab(user.role, tab);

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const title = TITLES[activeTab] || "Painel Administrativo";

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-background">
        <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} role={user.role} />

        <main className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-14 sm:h-16 items-center gap-2 sm:gap-4 px-3 sm:px-6">
              <SidebarTrigger className="flex-shrink-0" />

              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Breadcrumb className="hidden sm:block">
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/admin">Palavra Viva</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage className="truncate">{title}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>

                <h1 className="sm:hidden text-sm font-semibold truncate">{title}</h1>
              </div>

              <div className="hidden md:flex flex-col items-end leading-tight ml-auto text-right">
                <span className="text-sm font-medium">{user.name}</span>
                <span className="text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</span>
              </div>
              <Button onClick={() => setPasswordOpen(true)} variant="ghost" size="sm" className="ml-auto md:ml-0 flex-shrink-0" title="Trocar minha senha" aria-label="Trocar minha senha">
                <KeyRound className="w-4 h-4" />
                <span className="hidden sm:inline sm:ml-2">Senha</span>
              </Button>
              <Button onClick={handleLogout} variant="ghost" size="sm" className="flex-shrink-0" aria-label="Sair">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline sm:ml-2">Sair</span>
              </Button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto">
            <div className="container mx-auto p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6">
              <div className="space-y-1 hidden sm:block">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h1>
                <p className="text-sm text-muted-foreground">{DESCRIPTIONS[activeTab]}</p>
              </div>

              <div className="animate-fade-in" key={activeTab}>
                {show("dashboard") && <DashboardStats />}
                {show("testimonies") && <TestimoniesManager />}
                {show("drive") && <GoogleDriveManager canConfigure={user.role === "admin"} />}
                {show("media") && <MediaManager />}
                {show("events") && <EventsManager />}
                {show("registrations") && <RegistrationsOverview />}
                {show("templates") && <EventTemplatesManager />}
                {show("prayers") && <PrayerRequestsManager />}
                {show("contact") && <ContactMessagesManager />}
                {show("live") && <LiveStreamsManager />}
                {show("notifications") && <CustomNotificationsManager />}
                {show("settings") && <SiteSettingsManager />}
                {show("members") && <MembersManager />}
                {show("certificates") && <CertificatesManager />}
                {show("rosters") && <RostersManager />}
                {show("letters") && <LettersManager />}
                {show("minutes") && <MinutesManager />}
                {show("users") && <UsersManager currentUserId={user.id} />}
                {show("art") && <ArtHub />}
              </div>
            </div>
          </div>
        </main>
      </div>
      <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
    </SidebarProvider>
  );
}

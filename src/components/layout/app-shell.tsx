"use client";

import Link from "@/components/shared/app-link";
import { usePathname } from "next/navigation";
import { useAppRouter as useRouter } from "@/components/shared/app-link";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bell,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  LogOut,
  Sparkles,
  CalendarDays,
  Check,
  Command,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Logo } from "@/components/shared/logo";
import { LanguageToggle, ThemeToggle } from "@/components/shared/preferences";
import { DemoNotice } from "@/components/shared/demo-notice";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/primitives";
import { navigation } from "@/config/navigation";
import { plans } from "@/mocks/data";
import { cn, initials } from "@/lib/utils";

export function AppShell({ children }: { children: ReactNode }) {
  const { state, update, t, storageAvailable, mode, workspace } = useApp();
  const pathname = usePathname().replace(/^\/demo(?=\/)/, "");
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [query, setQuery] = useState("");
  async function leave() {
    if (mode === "demo") {
      update({ signedIn: false });
      router.push("/");
      return;
    }
    const result = await signOutAction();
    if (result.ok) {
      router.replace("/login");
      router.refresh();
    } else
      toast.error(
        t("Não foi possível encerrar a sessão. Tente novamente.", "Unable to sign out. Try again."),
      );
  }
  const current =
    navigation.find((item) => item.href === pathname.replace(/\/$/, "")) ?? navigation[0];
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 800px)");
    const sync = () => setIsMobile(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      }
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = setTimeout(
      () => document.querySelector<HTMLElement>(".sidebar-mobile-open .nav-link")?.focus(),
      50,
    );
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);
  return (
    <div className={cn("app-shell", state.sidebarCollapsed && "sidebar-collapsed")}>
      {mobileOpen && (
        <button
          className="sidebar-backdrop"
          aria-label={t("Fechar menu", "Close menu")}
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        id="pilot-sidebar"
        inert={isMobile && !mobileOpen ? true : undefined}
        className={cn("sidebar", mobileOpen && "sidebar-mobile-open")}
        aria-label={t("Menu principal", "Main menu")}
      >
        <div className="sidebar-brand">
          <Logo light href="/dashboard" />
          <button
            className="sidebar-close-mobile icon-button"
            aria-label={t("Fechar menu", "Close menu")}
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        <div className="workspace-label">
          <span className="workspace-icon">P</span>
          <div>
            <b>{t("Área do piloto", "Pilot workspace")}</b>
            <small>{t("Sua próxima conquista", "Your next achievement")}</small>
          </div>
        </div>
        <nav className="sidebar-nav">
          {["main", "progress", "account"].map((group) => (
            <div className="nav-group" key={group}>
              {group !== "account" && (
                <p className="nav-caption">
                  {group === "main"
                    ? t("TREINAMENTO", "TRAINING")
                    : t("SEU PROGRESSO", "YOUR PROGRESS")}
                </p>
              )}
              {navigation
                .filter((item) => item.group === group)
                .map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn("nav-link", current.href === href && "active")}
                    aria-current={current.href === href ? "page" : undefined}
                    title={state.sidebarCollapsed ? t(label) : undefined}
                  >
                    <Icon size={19} />
                    <span>{t(label)}</span>
                    {href === "/dashboard/examiner" && (
                      <small className="nav-new">{mode === "demo" ? "DEMO" : "GUIDED"}</small>
                    )}
                  </Link>
                ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-plan">
          <span className="plan-symbol">
            <Sparkles size={19} />
          </span>
          <p>
            <b>
              {mode === "demo"
                ? plans.find((plan) => plan.id === state.plan)?.name
                : workspace?.subscription?.status === "active"
                  ? workspace.subscription.plan_id
                  : t("Conta pessoal", "Personal account")}
            </b>
            <small>{t("Conheça seus próximos horizontes.", "Explore your next horizons.")}</small>
          </p>
          <Link href="/dashboard/subscription">{t("Explorar planos", "Explore plans")}</Link>
        </div>
        <div className="sidebar-bottom">
          <button
            onClick={() => void leave()}
            title={
              mode === "demo"
                ? t("Sair da demonstração", "Leave demo")
                : t("Sair da conta", "Sign out")
            }
          >
            <LogOut size={18} />
            <span>
              {mode === "demo"
                ? t("Sair da demonstração", "Leave demo")
                : t("Sair da conta", "Sign out")}
            </span>
          </button>
          <button
            className="collapse-button"
            onClick={() => update({ sidebarCollapsed: !state.sidebarCollapsed })}
            aria-label={
              state.sidebarCollapsed
                ? t("Expandir menu", "Expand sidebar")
                : t("Recolher menu", "Collapse sidebar")
            }
          >
            {state.sidebarCollapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
          </button>
        </div>
      </aside>
      <div className="app-content" inert={isMobile && mobileOpen ? true : undefined}>
        <header className="app-header">
          <div className="header-breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu-button"
              aria-expanded={mobileOpen}
              aria-controls="pilot-sidebar"
              aria-label={t("Abrir menu", "Open menu")}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </Button>
            <span className="breadcrumb-home">{t("Área do piloto", "Pilot workspace")}</span>
            <span className="breadcrumb-separator">/</span>
            <b>{t(current.label)}</b>
          </div>
          <div className="header-controls">
            <button
              className="header-search"
              onClick={() => setSearchOpen(true)}
              aria-label={t("Buscar na plataforma", "Search platform")}
            >
              <Search size={17} />
              <span>{t("Buscar", "Search")}</span>
              <kbd>
                <Command size={11} /> K
              </kbd>
            </button>
            <LanguageToggle />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("Notificações", "Notifications")}
              onClick={() => setNotificationOpen(true)}
            >
              <Bell size={19} />
            </Button>
            <Link className="user-avatar" href="/dashboard/settings" title={state.profile.name}>
              {initials(state.profile.name)}
            </Link>
          </div>
        </header>
        <main id="main-content" className="dashboard-main">
          <DemoNotice />
          {!storageAvailable && (
            <p className="storage-warning" role="status">
              {t(
                mode === "account"
                  ? "O armazenamento local está indisponível. Seus dados pessoais continuam vinculados à sua conta."
                  : "O armazenamento local está indisponível. As alterações valerão apenas nesta sessão.",
                mode === "account"
                  ? "Local storage is unavailable. Your personal data remains linked to your account."
                  : "Local storage is unavailable. Changes will last for this session only.",
              )}
            </p>
          )}
          {children}
          <footer className="app-footer">
            <span>© 2026 AeroSpeak AI</span>
            <span>Your English. Your Flight. Your Future.</span>
            <Link href="/privacy">{t("Privacidade", "Privacy")}</Link>
          </footer>
        </main>
      </div>
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent
          title={t("Para onde vamos?", "Where are we heading?")}
          description={t("Encontre uma área da plataforma.", "Find an area of the platform.")}
        >
          <div className="search-input-wrap">
            <Search size={19} />
            <input
              className="input"
              placeholder={t("Buscar treinamento, relatório…", "Search training, report…")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={t("Buscar páginas", "Search pages")}
            />
          </div>
          <div className="command-results">
            {navigation
              .filter((item) =>
                `${item.label.pt} ${item.label.en}`.toLowerCase().includes(query.toLowerCase()),
              )
              .map(({ href, label, icon: Icon }) => (
                <Link
                  href={href}
                  key={href}
                  onClick={() => {
                    setSearchOpen(false);
                    setQuery("");
                  }}
                >
                  <Icon size={19} />
                  {t(label)}
                </Link>
              ))}
            {navigation.every(
              (item) =>
                !`${item.label.pt} ${item.label.en}`.toLowerCase().includes(query.toLowerCase()),
            ) && (
              <p className="muted text-center py-6">
                {t("Nenhuma página encontrada.", "No pages found.")}
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={notificationOpen} onOpenChange={setNotificationOpen}>
        <DialogContent
          title={t("Seu radar de atividades", "Your activity radar")}
          description={t(
            mode === "demo"
              ? "Sugestões demonstrativas para sua próxima sessão."
              : "Organize sua próxima sessão de estudo.",
            mode === "demo"
              ? "Sample suggestions for your next session."
              : "Organize your next study session.",
          )}
        >
          {state.notifications ? (
            <>
              <div className="notification-item">
                <span className="icon-tile">
                  <CalendarDays size={20} />
                </span>
                <div>
                  <h3>{t("Seu plano está pronto", "Your plan is ready")}</h3>
                  <p>
                    {t(
                      "Encontre uma atividade para manter o ritmo de estudos.",
                      "Find an activity to keep your study momentum.",
                    )}
                  </p>
                  <Link href="/dashboard/study-plan" onClick={() => setNotificationOpen(false)}>
                    {t("Ver plano de estudos", "View study plan")}
                  </Link>
                </div>
              </div>
              <div className="notification-item">
                <span className="icon-tile green">
                  <Check size={20} />
                </span>
                <div>
                  <h3>
                    {mode === "demo"
                      ? t("Relatório de exemplo disponível", "Sample report available")
                      : t("Seus registros de aprendizagem", "Your learning records")}
                  </h3>
                  <p>
                    {t("Explore as seis competências ICAO.", "Explore the six ICAO competencies.")}
                  </p>
                  <Link href="/dashboard/performance" onClick={() => setNotificationOpen(false)}>
                    {t("Abrir relatório", "Open report")}
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <EmptyState
              icon={<Bell size={25} />}
              title={t("Sugestões pausadas.", "Suggestions paused.")}
              description={t(
                "Você pode reativar as sugestões de atividades a qualquer momento.",
                "You can enable activity suggestions at any time.",
              )}
            >
              <Button variant="outline" onClick={() => update({ notifications: true })}>
                {t("Reativar sugestões", "Enable suggestions")}
              </Button>
            </EmptyState>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

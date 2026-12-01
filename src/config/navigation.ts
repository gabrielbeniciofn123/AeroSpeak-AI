import {
  LayoutDashboard,
  Plane,
  Video,
  Layers3,
  Headphones,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  History,
  Settings2,
  CreditCard,
} from "lucide-react";

export const navigation = [
  {
    href: "/dashboard",
    label: { pt: "Visão geral", en: "Overview" },
    icon: LayoutDashboard,
    group: "main",
  },
  {
    href: "/dashboard/simulations",
    label: { pt: "Simulado completo", en: "Exam simulations" },
    icon: Plane,
    group: "main",
  },
  {
    href: "/dashboard/examiner",
    label: { pt: "Examinadora IA", en: "AI examiner" },
    icon: Video,
    group: "main",
  },
  {
    href: "/dashboard/training",
    label: { pt: "Treinamento por etapas", en: "Practice by part" },
    icon: Layers3,
    group: "main",
  },
  {
    href: "/dashboard/listening",
    label: { pt: "Listening ATC", en: "ATC listening" },
    icon: Headphones,
    group: "main",
  },
  {
    href: "/dashboard/questions",
    label: { pt: "Banco de questões", en: "Question bank" },
    icon: BookOpen,
    group: "main",
  },
  {
    href: "/dashboard/study-plan",
    label: { pt: "Plano de estudos", en: "Study plan" },
    icon: CalendarDays,
    group: "progress",
  },
  {
    href: "/dashboard/performance",
    label: { pt: "Meu desempenho", en: "My performance" },
    icon: ChartNoAxesCombined,
    group: "progress",
  },
  {
    href: "/dashboard/history",
    label: { pt: "Histórico de simulados", en: "Session history" },
    icon: History,
    group: "progress",
  },
  {
    href: "/dashboard/settings",
    label: { pt: "Configurações", en: "Settings" },
    icon: Settings2,
    group: "account",
  },
  {
    href: "/dashboard/subscription",
    label: { pt: "Minha assinatura", en: "My subscription" },
    icon: CreditCard,
    group: "account",
  },
] as const;

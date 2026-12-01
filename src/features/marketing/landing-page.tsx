"use client";

import Link from "@/components/shared/app-link";
import { useState } from "react";
import {
  AudioLines,
  BookOpen,
  ChartNoAxesCombined,
  Check,
  CheckCheck,
  Clock3,
  Compass,
  Layers3,
  Menu,
  Mic,
  Monitor,
  PhoneOff,
  Plane,
  Play,
  Plus,
  Radio,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  Video,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Logo } from "@/components/shared/logo";
import { LanguageToggle, ThemeToggle } from "@/components/shared/preferences";
import { Reveal } from "@/components/shared/reveal";
import { Waveform } from "@/components/shared/waveform";
import { Button } from "@/components/ui/button";
import { Badge, Progress } from "@/components/ui/primitives";
import { CompetencyRadar } from "@/components/charts/training-charts";
import { PricingCards, BillingToggle } from "@/features/billing/pricing-cards";
import { competencies, simulations } from "@/mocks/data";

export function LandingPage() {
  const { t } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [annual, setAnnual] = useState(false);
  const [competency, setCompetency] = useState(0);
  const links = [
    { href: "#how-it-works", label: t("Como funciona", "How it works") },
    { href: "#simulator", label: t("O simulador", "The simulator") },
    { href: "#plans", label: t("Planos", "Plans") },
    { href: "#faq", label: t("Dúvidas", "FAQ") },
  ];
  const faqs = [
    {
      q: t("O que posso experimentar nesta versão?", "What can I try in this version?"),
      a: t(
        "Você pode explorar o painel, navegar por uma entrevista simulada, testar seu microfone localmente e conhecer relatórios, exercícios e planos de estudo. A examinadora é uma personagem demonstrativa: nenhuma inteligência artificial está conectada.",
        "You can explore the dashboard, navigate a simulated interview, test your microphone locally and discover reports, exercises and study plans. The examiner is a demonstration character: no AI is connected.",
      ),
    },
    {
      q: t(
        "A plataforma emite uma certificação ICAO?",
        "Does the platform issue an ICAO certificate?",
      ),
      a: t(
        "Não. O AeroSpeak AI é uma proposta de ferramenta de treinamento. Os níveis exibidos nesta versão são dados ilustrativos e não representam uma certificação oficial da ANAC ou ICAO.",
        "No. AeroSpeak AI is a proposed training tool. Levels shown in this version are illustrative data and do not represent official ANAC or ICAO certification.",
      ),
    },
    {
      q: t("Preciso ter experiência como piloto?", "Do I need experience as a pilot?"),
      a: t(
        "A interface foi pensada para diferentes momentos da carreira, de alunos em formação a pilotos experientes. O onboarding permite definir sua experiência, seu nível atual e seus objetivos.",
        "The interface is designed for different career stages, from student pilots to experienced professionals. Onboarding lets you set your experience, current level and goals.",
      ),
    },
    {
      q: t("Como o nível geral é apresentado?", "How is the overall level displayed?"),
      a: t(
        "O relatório demonstrativo considera a menor nota entre Pronunciation, Structure, Vocabulary, Fluency, Comprehension e Interaction. Ele também mostra onde concentrar sua prática.",
        "The sample report takes the lowest score across Pronunciation, Structure, Vocabulary, Fluency, Comprehension and Interaction. It also shows where to focus your practice.",
      ),
    },
    {
      q: t("Há alguma cobrança para testar?", "Is there a charge to try the demo?"),
      a: t(
        "Não. Os planos e preços são apenas demonstrações da experiência comercial. Nenhum pagamento é processado e nenhum cartão é solicitado.",
        "No. Plans and prices only demonstrate the commercial experience. No payment is processed and no card is requested.",
      ),
    },
    {
      q: t("Onde ficam meus dados nesta demonstração?", "Where does the demo keep my data?"),
      a: t(
        "Preferências e alterações do perfil ficam apenas no armazenamento local deste navegador. Senhas não são salvas. O teste de microfone é local e não grava nem envia áudio.",
        "Preferences and profile changes stay in this browser's local storage. Passwords are not saved. The microphone test is local and does not record or upload audio.",
      ),
    },
  ];
  return (
    <div className="marketing">
      <header className="site-header site-container">
        <Logo />
        <nav aria-label={t("Navegação principal", "Main navigation")}>
          {links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="site-header-actions">
          <LanguageToggle />
          <span className="theme-landing">
            <ThemeToggle />
          </span>
          <Button variant="ghost" asChild>
            <Link href="/login">{t("Entrar", "Log in")}</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">{t("Começar agora", "Get started")}</Link>
          </Button>
          <Button
            className="mobile-menu-button"
            variant="ghost"
            size="icon"
            aria-label={t("Abrir navegação", "Open navigation")}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </Button>
        </div>
      </header>
      {menuOpen && (
        <nav className="site-mobile-nav" aria-label={t("Navegação móvel", "Mobile navigation")}>
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </a>
          ))}
          <Link href="/login">{t("Entrar", "Log in")}</Link>
          <Link href="/signup" className="text-blue">
            {t("Criar minha conta", "Create my account")}
          </Link>
          <div className="flex gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </nav>
      )}
      <main id="main-content">
        <section className="marketing-hero">
          <img
            src="/images/flight-wing.jpg"
            alt={t("Aeronave comercial em aproximação", "Commercial aircraft on approach")}
            fetchPriority="high"
          />
          <div className="hero-inner site-container">
            <div className="hero-kicker">
              {t("Seu próximo nível começa aqui", "Your next level starts here")}
            </div>
            <h1>
              Master Aviation
              <br />
              English.
              <br />
              <em>Fly beyond borders.</em>
            </h1>
            <p className="hero-description">
              {t(
                "Prepare seu inglês aeronáutico com prática guiada e uma rotina de estudos. Conheça também a demonstração da futura examinadora virtual.",
                "Build your aviation English with guided practice and a study routine. Explore the demonstration of our future virtual examiner.",
              )}
            </p>
            <div className="hero-ctas">
              <Button size="lg" asChild>
                <Link href="/signup">{t("Começar meu treinamento", "Start my training")}</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/demo/dashboard/examiner">
                  <Play size={16} fill="currentColor" />
                  {t("Conhecer o simulador", "Explore the simulator")}
                </Link>
              </Button>
            </div>
            <p className="hero-note">
              <ShieldCheck size={14} />
              {t(
                "Explore a demonstração. Sem cartão de crédito.",
                "Explore the demo. No credit card required.",
              )}
            </p>
            <div className="hero-bottom">
              <span>
                <Plane size={15} />
                {t("PREPARAÇÃO SDEA", "SDEA PREPARATION")}
              </span>
              <span>
                <Target size={15} />
                {t("6 COMPETÊNCIAS ICAO", "6 ICAO COMPETENCIES")}
              </span>
              <span>
                <Clock3 size={15} />
                {t("NO SEU RITMO", "AT YOUR OWN PACE")}
              </span>
            </div>
            <div className="hero-session">
              <div className="hero-session-label">
                {t("Seu próximo voo começa aqui", "Your next flight starts here")}
                <span>DEMO</span>
              </div>
              <div className="hero-examiner">
                <img src="/images/examiner.jpg" alt="" />
                <div>
                  <strong>Meet Sarah</strong>
                  <small>{t("Sua examinadora virtual", "Your virtual examiner")}</small>
                </div>
              </div>
              <div className="hero-session-wave">
                <Waveform active small />
                <span>Ready when you are.</span>
              </div>
            </div>
          </div>
        </section>
        <div className="site-container trust-strip">
          <div className="trust-item">
            <Compass />
            <div>
              <h3>{t("Uma preparação com direção", "Preparation with direction")}</h3>
              <p>
                {t("Pratique as quatro etapas do SDEA.", "Practice the four parts of the SDEA.")}
              </p>
            </div>
          </div>
          <div className="trust-item">
            <AudioLines />
            <div>
              <h3>{t("Mais confiança para falar", "More confidence to speak")}</h3>
              <p>{t("Inglês em contexto aeronáutico.", "English in an aviation context.")}</p>
            </div>
          </div>
          <div className="trust-item">
            <ChartNoAxesCombined />
            <div>
              <h3>{t("Evolução que você enxerga", "Progress you can see")}</h3>
              <p>{t("Um olhar sobre cada competência.", "A closer look at every competency.")}</p>
            </div>
          </div>
        </div>
        <section id="how-it-works" className="marketing-section site-container">
          <Reveal>
            <div className="section-intro centered">
              <p className="eyebrow">
                {t("Do seu objetivo ao próximo nível", "From your goal to your next level")}
              </p>
              <h2>{t("Um plano de voo para o seu inglês.", "A flight plan for your English.")}</h2>
              <p>
                {t(
                  "Transforme a preparação em uma rotina clara. Saiba por onde começar, o que praticar e como acompanhar sua evolução.",
                  "Turn preparation into a clear routine. Know where to start, what to practice and how to track your progress.",
                )}
              </p>
            </div>
            <div className="how-grid">
              {[
                {
                  icon: Target,
                  title: t("Defina seu destino", "Set your destination"),
                  text: t(
                    "Conte um pouco sobre sua experiência e seu objetivo. Organize uma rotina que caiba na sua agenda.",
                    "Share your experience and goals. Organize a routine that fits your schedule.",
                  ),
                },
                {
                  icon: Mic,
                  title: t("Pratique em contexto", "Practice in context"),
                  text: t(
                    "Explore temas aeronáuticos, interações com ATC e situações inesperadas em uma experiência de entrevista.",
                    "Explore aviation topics, ATC interactions and unexpected situations in an interview experience.",
                  ),
                },
                {
                  icon: ChartNoAxesCombined,
                  title: t("Acompanhe sua rota", "Track your course"),
                  text: t(
                    "Visualize cada competência, identifique pontos de atenção e escolha o próximo treino com mais clareza.",
                    "Visualize every competency, identify areas for improvement and choose your next practice with clarity.",
                  ),
                },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="how-item">
                  <span className="icon-tile">
                    <Icon size={23} />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>
        <section id="simulator" className="marketing-section examiner-section">
          <div className="site-container examiner-feature">
            <Reveal className="examiner-preview">
              <div className="preview-chrome">
                <span>
                  <Video size={13} />
                  AeroSpeak Interview Room
                </span>
                <span>DEMO · 04:32</span>
              </div>
              <div className="preview-portrait">
                <img
                  src="/images/examiner.jpg"
                  alt={t(
                    "Retrato ilustrativo da personagem examinadora Sarah",
                    "Illustrative portrait of Sarah, the examiner character",
                  )}
                  loading="lazy"
                />
                <div className="preview-identity">
                  Sarah Mitchell
                  <span>
                    {t(
                      "Examinadora virtual · Imagem ilustrativa",
                      "Virtual examiner · Illustrative image",
                    )}
                  </span>
                </div>
                <div className="preview-voice">
                  <Waveform active small />
                </div>
              </div>
              <div className="preview-question">
                <small>PART 1 · AVIATION TOPICS</small>“What inspired you to become a pilot?”
              </div>
              <div className="preview-controls" aria-hidden="true">
                <span>
                  <Mic size={16} />
                </span>
                <span>
                  <SlidersHorizontal size={16} />
                </span>
                <span>
                  <PhoneOff size={16} />
                </span>
              </div>
            </Reveal>
            <Reveal className="examiner-copy">
              <div className="section-intro">
                <p className="eyebrow">
                  {t("Conheça sua examinadora virtual", "Meet your virtual examiner")}
                </p>
                <h2>
                  {t(
                    "Uma conversa que prepara você para ir além.",
                    "A conversation that prepares you to go further.",
                  )}
                </h2>
                <p>
                  {t(
                    "Uma sala de entrevista pensada para manter o foco naquilo que importa: sua comunicação. Conheça Sarah e explore cada momento da experiência.",
                    "An interview room designed to keep the focus on what matters: your communication. Meet Sarah and explore every moment of the experience.",
                  )}
                </p>
              </div>
              <div className="feature-checks">
                <p>
                  <CheckCheck size={18} />
                  {t(
                    "Etapas organizadas e objetivos claros",
                    "Organized parts and clear objectives",
                  )}
                </p>
                <p>
                  <CheckCheck size={18} />
                  {t("Preparação de áudio antes de começar", "Audio preparation before you start")}
                </p>
                <p>
                  <CheckCheck size={18} />
                  {t(
                    "Relatório detalhado ao final da jornada",
                    "Detailed report at the end of your journey",
                  )}
                </p>
              </div>
              <Button asChild>
                <Link href="/demo/dashboard/examiner">
                  <Play size={16} />
                  {t("Experimentar a demonstração", "Try the demonstration")}
                </Link>
              </Button>
              <p className="feature-disclaimer">
                {t(
                  "Prévia navegável com imagem e respostas ilustrativas. Sem IA conectada nesta versão.",
                  "Navigable preview with illustrative image and responses. No AI connected in this version.",
                )}
              </p>
            </Reveal>
          </div>
        </section>
        <section className="marketing-section site-container" id="exam-parts">
          <Reveal>
            <div className="section-heading-inline">
              <div className="section-intro">
                <p className="eyebrow">
                  {t("Cada etapa, uma nova habilidade", "Every part, a new skill")}
                </p>
                <h2>{t("Conheça a sua próxima missão.", "Meet your next mission.")}</h2>
                <p>
                  {t(
                    "Treine a jornada completa ou concentre-se no que precisa de mais atenção.",
                    "Practice the full journey or focus on what needs more attention.",
                  )}
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href="/demo/dashboard/training">
                  <Layers3 size={16} />
                  {t("Explorar treinamentos", "Explore training")}
                </Link>
              </Button>
            </div>
            <div className="stages-grid">
              {simulations
                .filter((item) => item.id.startsWith("part-"))
                .map((item, index) => {
                  const Icon = [BookOpen, Radio, Compass, Monitor][index];
                  return (
                    <article className="stage-card" key={item.id}>
                      <span className="icon-tile">
                        <Icon size={23} />
                      </span>
                      <span className="stage-label">{item.subtitle}</span>
                      <h3>{t(item.title)}</h3>
                      <p>{t(item.description)}</p>
                      <div className="inline-meta">
                        <span>
                          <Clock3 size={14} />
                          {item.duration} min
                        </span>
                        <Link
                          href={`/demo/dashboard/examiner?mode=${item.id}`}
                          className="text-link"
                        >
                          {t("Conhecer etapa", "Explore this part")}
                        </Link>
                      </div>
                    </article>
                  );
                })}
            </div>
          </Reveal>
        </section>
        <section className="site-container">
          <Reveal className="competencies-section">
            <div>
              <p className="eyebrow">
                {t(
                  "6 competências. Uma comunicação melhor.",
                  "6 competencies. Better communication.",
                )}
              </p>
              <h2>
                {t(
                  "Muito além de saber as palavras certas.",
                  "So much more than knowing the right words.",
                )}
              </h2>
              <p className="competency-copy">
                {t(
                  "Sua comunicação é um conjunto de habilidades. Explore os seis pilares linguísticos que orientam a experiência de treinamento.",
                  "Your communication combines multiple skills. Explore the six language pillars that guide the training experience.",
                )}
              </p>
              <div
                className="competency-buttons"
                aria-label={t("Explorar competências", "Explore competencies")}
              >
                {competencies.map((item, i) => (
                  <button
                    key={item.id}
                    aria-pressed={i === competency}
                    onClick={() => setCompetency(i)}
                  >
                    <Check size={14} />
                    {item.name}
                  </button>
                ))}
              </div>
              <p className="competency-detail" aria-live="polite">
                {t(competencies[competency].description)}
              </p>
            </div>
            <div className="landing-radar">
              <div className="panel-heading">
                <h3>{t("Uma visão do seu desempenho", "A view of your performance")}</h3>
                <Badge>DEMO</Badge>
              </div>
              <CompetencyRadar dark />
              <div className="radar-footer">
                <span>{t("Nível demonstrativo", "Sample level")}</span>
                <strong>ICAO 4 · Operational</strong>
              </div>
            </div>
          </Reveal>
        </section>
        <section className="marketing-section site-container">
          <Reveal className="report-showcase">
            <div className="report-mini">
              <div className="report-score-row">
                <div>
                  <span>{t("SEU RELATÓRIO DEMONSTRATIVO", "YOUR SAMPLE REPORT")}</span>
                  <strong>
                    ICAO 4 <small>Operational</small>
                  </strong>
                </div>
                <span className="icon-tile">
                  <ChartNoAxesCombined size={23} />
                </span>
              </div>
              <div className="report-mini-skills">
                {competencies.map((item) => (
                  <div key={item.id} className="report-mini-skill">
                    <span>{item.name}</span>
                    <Progress value={(item.score / 6) * 100} label={item.name} />
                    <b>{item.score}</b>
                  </div>
                ))}
              </div>
              <div className="report-mini-note">
                <Target size={17} />
                <p>
                  {t(
                    "Próximo foco: fluência em situações inesperadas.",
                    "Next focus: fluency in unexpected situations.",
                  )}
                </p>
              </div>
            </div>
            <div className="section-intro">
              <p className="eyebrow">{t("Clareza para evoluir", "Clarity to grow")}</p>
              <h2>
                {t(
                  "Entenda onde você está. Descubra como ir além.",
                  "Know where you are. Discover how to go further.",
                )}
              </h2>
              <p>
                {t(
                  "Um relatório que transforma dados em direção: competências, pontos fortes, oportunidades de melhoria e exercícios para sua próxima sessão.",
                  "A report that turns data into direction: competencies, strengths, opportunities for improvement and exercises for your next session.",
                )}
              </p>
              <div className="feature-checks mt-6">
                <p>
                  <CheckCheck size={18} />
                  {t("Análise por competência", "Analysis by competency")}
                </p>
                <p>
                  <CheckCheck size={18} />
                  {t("Transcrição e exemplos de respostas", "Transcript and response examples")}
                </p>
                <p>
                  <CheckCheck size={18} />
                  {t("Recomendações para a próxima sessão", "Recommendations for the next session")}
                </p>
              </div>
              <Button variant="outline" asChild>
                <Link href="/demo/dashboard/performance">
                  {t("Explorar relatório de exemplo", "Explore sample report")}
                </Link>
              </Button>
              <p className="feature-disclaimer">
                {t(
                  "Estimativas para treinamento. Não constitui certificação oficial.",
                  "Training estimates. Does not constitute official certification.",
                )}
              </p>
            </div>
          </Reveal>
        </section>
        <section id="plans" className="marketing-section pricing-section">
          <div className="site-container">
            <Reveal>
              <div className="section-intro centered">
                <p className="eyebrow">
                  {t("Escolha seu próximo horizonte", "Choose your next horizon")}
                </p>
                <h2>{t("Um plano para cada destino.", "A plan for every destination.")}</h2>
                <p>
                  {t(
                    "Conheça uma prévia dos planos do AeroSpeak AI. Nesta demonstração, todos os recursos podem ser explorados livremente.",
                    "Preview AeroSpeak AI plans. In this demonstration, you can freely explore all features.",
                  )}
                </p>
              </div>
              <BillingToggle annual={annual} onChange={setAnnual} />
              <PricingCards annual={annual} />
              <p className="pricing-disclaimer">
                {t(
                  "Preços e benefícios ilustrativos. Sem cobrança, renovação ou contratação real nesta versão.",
                  "Illustrative prices and benefits. No charges, renewals or real subscriptions in this version.",
                )}
              </p>
            </Reveal>
          </div>
        </section>
        <section id="faq" className="marketing-section site-container">
          <Reveal className="faq-layout">
            <div className="section-intro">
              <p className="eyebrow">{t("Antes da decolagem", "Before takeoff")}</p>
              <h2>{t("Tudo pronto para começar?", "Ready to get started?")}</h2>
              <p>
                {t(
                  "Algumas respostas para você conhecer melhor a experiência.",
                  "A few answers to help you get to know the experience.",
                )}
              </p>
            </div>
            <div className="faq-list">
              {faqs.map((item, i) => (
                <details key={item.q} open={i === 0 ? true : undefined}>
                  <summary>
                    {item.q}
                    <Plus size={20} />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </section>
        <Reveal className="site-container final-cta">
          <div>
            <p className="eyebrow">YOUR ENGLISH. YOUR FLIGHT. YOUR FUTURE.</p>
            <h2>
              {t("Seu futuro não precisa de fronteiras.", "Your future doesn't need borders.")}
            </h2>
            <p>
              {t(
                "Dê o próximo passo no seu inglês aeronáutico.",
                "Take the next step in your aviation English.",
              )}
            </p>
          </div>
          <Button size="lg" asChild>
            <Link href="/signup">{t("Começar meu treinamento", "Start my training")}</Link>
          </Button>
        </Reveal>
      </main>
      <footer className="site-footer">
        <div className="site-container">
          <div className="footer-top">
            <div>
              <Logo />
              <p>Your English. Your Flight. Your Future.</p>
            </div>
            <div className="footer-links">
              <div>
                <h3>{t("Plataforma", "Platform")}</h3>
                <a href="#simulator">{t("Simulador", "Simulator")}</a>
                <Link href="/demo/dashboard/training">{t("Treinamentos", "Training")}</Link>
                <a href="#plans">{t("Planos", "Plans")}</a>
              </div>
              <div>
                <h3>{t("Saiba mais", "Learn more")}</h3>
                <a href="#faq">{t("Perguntas frequentes", "FAQ")}</a>
                <Link href="/privacy">{t("Privacidade", "Privacy")}</Link>
                <Link href="/terms">{t("Termos de uso", "Terms of use")}</Link>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              © 2026 AeroSpeak AI. {t("Todos os direitos reservados.", "All rights reserved.")}
            </span>
            <span>
              {t(
                "Projeto demonstrativo independente. Sem vínculo com ANAC ou ICAO.",
                "Independent demonstration project. Not affiliated with ANAC or ICAO.",
              )}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

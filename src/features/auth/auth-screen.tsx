"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, LockKeyhole, Mail, Plane } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Logo } from "@/components/shared/logo";
import { LanguageToggle, ThemeToggle } from "@/components/shared/preferences";
import { DemoNotice } from "@/components/shared/demo-notice";
import { Button } from "@/components/ui/button";
import { Field, Spinner } from "@/components/ui/primitives";
import { mockDelay, simulateSignIn } from "@/services/mock-service";
import type { PlanId } from "@/types";

type AuthMode = "login" | "signup" | "forgot" | "reset";

function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "new-password" | "current-password";
}) {
  const { t } = useApp();
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-wrap">
      <input
        id={id}
        className="input"
        type={visible ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        minLength={8}
        maxLength={128}
        required
        autoComplete={autoComplete}
        placeholder={t("Pelo menos 8 caracteres", "At least 8 characters")}
      />
      <button
        className="icon-button"
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={
          visible ? t("Ocultar senha", "Hide password") : t("Mostrar senha", "Show password")
        }
      >
        {visible ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}

export function AuthScreen({ mode }: { mode: AuthMode }) {
  const { update, t } = useApp();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (mode !== "signup") return;
    const plan = new URLSearchParams(window.location.search).get("plan");
    if (plan && ["essentials", "professional", "command"].includes(plan))
      update({ plan: plan as PlanId });
  }, [mode, update]);
  const titles = {
    login: t("Bem-vindo de volta.", "Welcome back."),
    signup: t("Seu próximo capítulo começa aqui.", "Your next chapter starts here."),
    forgot: t("Vamos retomar sua rota.", "Let's get you back on course."),
    reset: t("Uma nova senha. Um novo começo.", "A new password. A fresh start."),
  };
  const descriptions = {
    login: t(
      "Entre na demonstração e continue sua preparação.",
      "Enter the demo and continue your preparation.",
    ),
    signup: t(
      "Crie um perfil demonstrativo e conheça uma nova forma de se preparar.",
      "Create a demo profile and discover a new way to prepare.",
    ),
    forgot: t(
      "Informe seu e-mail para experimentar o fluxo de recuperação.",
      "Enter your email to try the recovery flow.",
    ),
    reset: t(
      "Experimente a interface de redefinição. Nenhuma senha real será alterada.",
      "Try the reset interface. No real password will be changed.",
    ),
  };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if ((mode === "reset" || mode === "signup") && password !== confirmPassword) {
      setError(t("As senhas precisam ser iguais.", "Passwords must match."));
      return;
    }
    if (mode === "signup" && !name.trim()) {
      setError(t("Informe seu nome.", "Enter your name."));
      return;
    }
    setLoading(true);
    try {
      if (mode === "login" || mode === "signup") {
        await simulateSignIn(email, password);
        update((current) => ({
          signedIn: true,
          profile: {
            ...current.profile,
            email,
            name:
              mode === "signup"
                ? name.trim()
                : current.profile.email === email
                  ? current.profile.name
                  : email.split("@")[0].replace(/[._-]/g, " "),
          },
        }));
        toast.success(
          t(
            "Perfil demonstrativo pronto. Bons treinos!",
            "Demo profile ready. Enjoy your training!",
          ),
        );
        router.push(mode === "signup" ? "/onboarding" : "/dashboard");
      } else {
        await mockDelay();
        setPassword("");
        setConfirmPassword("");
        setSuccess(true);
      }
    } catch {
      setError(
        t(
          "Confira o e-mail e use uma senha com pelo menos 8 caracteres.",
          "Check the email and use a password of at least 8 characters.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="auth-shell">
      <aside className="auth-visual">
        <img src="/images/aircraft.jpg" alt="" />
        <Logo light />
        <div className="auth-visual-copy">
          <p className="eyebrow">READY FOR YOUR NEXT LEVEL.</p>
          <h2>
            Your English.
            <br />
            Your Flight.
            <br />
            Your Future.
          </h2>
          <p>
            {t(
              "O mundo é maior quando você se comunica com confiança.",
              "The world gets bigger when you communicate with confidence.",
            )}
          </p>
        </div>
        <p className="auth-visual-footer">
          AeroSpeak AI · {t("Inglês para novos horizontes.", "English for new horizons.")}
        </p>
      </aside>
      <div className="auth-main">
        <div className="auth-top">
          <div className="auth-mobile-logo">
            <Logo />
          </div>
          <LanguageToggle />
          <ThemeToggle />
        </div>
        <main id="main-content" className="auth-form-wrap">
          <DemoNotice compact />
          {success ? (
            <div className="success-panel mt-8">
              <span className="icon-tile green">
                {mode === "forgot" ? <Mail size={25} /> : <Check size={25} />}
              </span>
              <h1>
                {mode === "forgot"
                  ? t("Fluxo de recuperação simulado.", "Recovery flow simulated.")
                  : t("Redefinição demonstrativa concluída.", "Demo reset complete.")}
              </h1>
              <p>
                {mode === "forgot"
                  ? t(
                      `Em uma versão conectada, um link seria enviado para ${email}. Nesta demonstração, nenhum e-mail foi enviado.`,
                      `In a connected version, a link would be sent to ${email}. No email was sent in this demonstration.`,
                    )
                  : t(
                      "Nenhuma credencial real foi alterada ou armazenada. Você já pode voltar à demonstração de login.",
                      "No real credential was changed or stored. You can return to the login demonstration.",
                    )}
              </p>
              <Button asChild>
                <Link href={mode === "forgot" ? "/reset-password" : "/login"}>
                  {mode === "forgot"
                    ? t("Testar redefinição de senha", "Try password reset")
                    : t("Voltar para o login", "Return to login")}
                </Link>
              </Button>
            </div>
          ) : (
            <>
              <h1>{titles[mode]}</h1>
              <p>{descriptions[mode]}</p>
              <form className="form-stack" onSubmit={submit}>
                {mode === "signup" && (
                  <Field label={t("Nome completo", "Full name")} htmlFor="full-name">
                    <input
                      id="full-name"
                      className="input"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                      maxLength={80}
                      placeholder={t("Como podemos chamar você?", "What should we call you?")}
                    />
                  </Field>
                )}
                {mode !== "reset" && (
                  <Field label={t("E-mail", "Email")} htmlFor="email">
                    <input
                      id="email"
                      className="input"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                      maxLength={200}
                      placeholder="pilot@example.com"
                    />
                  </Field>
                )}
                {mode !== "forgot" && (
                  <Field
                    label={
                      mode === "reset" ? t("Nova senha", "New password") : t("Senha", "Password")
                    }
                    htmlFor="password"
                  >
                    <PasswordInput
                      id="password"
                      value={password}
                      onChange={setPassword}
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                    />
                  </Field>
                )}
                {(mode === "signup" || mode === "reset") && (
                  <Field
                    label={t("Confirmar senha", "Confirm password")}
                    htmlFor="confirm-password"
                  >
                    <PasswordInput
                      id="confirm-password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      autoComplete="new-password"
                    />
                  </Field>
                )}
                {mode === "login" && (
                  <div className="auth-inline">
                    <span className="muted">{t("Acesso simulado", "Simulated access")}</span>
                    <Link href="/forgot-password" className="text-link">
                      {t("Esqueceu a senha?", "Forgot password?")}
                    </Link>
                  </div>
                )}
                {mode === "signup" && (
                  <label className="auth-check">
                    <input
                      type="checkbox"
                      checked={accepted}
                      onChange={(event) => setAccepted(event.target.checked)}
                      required
                    />
                    <span>
                      {t(
                        "Entendo que esta é uma demonstração e li os",
                        "I understand this is a demonstration and have read the",
                      )}{" "}
                      <Link href="/terms">{t("termos de uso", "terms of use")}</Link>{" "}
                      {t("e a", "and")}{" "}
                      <Link href="/privacy">{t("política de privacidade", "privacy policy")}</Link>.
                    </span>
                  </label>
                )}
                {error && (
                  <p className="field-error" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" size="lg" disabled={loading}>
                  {loading ? (
                    <Spinner />
                  ) : mode === "forgot" ? (
                    <Mail size={17} />
                  ) : mode === "reset" ? (
                    <LockKeyhole size={17} />
                  ) : null}
                  {loading
                    ? t("Preparando sua rota…", "Preparing your route…")
                    : mode === "login"
                      ? t("Entrar na demonstração", "Enter demonstration")
                      : mode === "signup"
                        ? t("Criar perfil demonstrativo", "Create demo profile")
                        : mode === "forgot"
                          ? t("Simular recuperação", "Simulate recovery")
                          : t("Simular nova senha", "Simulate new password")}
                </Button>
              </form>
              {mode === "login" && (
                <>
                  <div className="auth-divider">{t("CONHEÇA PRIMEIRO", "TAKE A LOOK FIRST")}</div>
                  <Button variant="outline" asChild className="w-full">
                    <Link href="/dashboard">
                      <Plane size={16} />
                      {t("Explorar sem cadastro", "Explore without signing up")}
                    </Link>
                  </Button>
                </>
              )}
              <p className="auth-bottom">
                {mode === "login" ? (
                  <>
                    {t("Ainda não tem um perfil?", "Don't have a profile?")}{" "}
                    <Link href="/signup">{t("Comece aqui", "Start here")}</Link>
                  </>
                ) : mode === "signup" ? (
                  <>
                    {t("Já tem um perfil?", "Already have a profile?")}{" "}
                    <Link href="/login">{t("Entrar", "Log in")}</Link>
                  </>
                ) : (
                  <Link href="/login">{t("Voltar para o login", "Return to login")}</Link>
                )}
              </p>
              {(mode === "login" || mode === "signup") && (
                <p className="field-hint text-center mt-5">
                  {t(
                    "Use dados fictícios. Qualquer e-mail válido e senha de 8+ caracteres funcionam. Senhas não são armazenadas.",
                    "Use fictional details. Any valid email and 8+ character password work. Passwords are not stored.",
                  )}
                </p>
              )}
            </>
          )}
        </main>
        <footer className="auth-footer">
          <Link href="/">{t("Página inicial", "Home")}</Link>
          <Link href="/privacy">{t("Privacidade", "Privacy")}</Link>
          <span>© 2026 AeroSpeak AI</span>
        </footer>
      </div>
    </div>
  );
}

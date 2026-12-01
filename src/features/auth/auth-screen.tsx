"use client";
import Link from "@/components/shared/app-link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, LockKeyhole, Mail, Plane, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Logo } from "@/components/shared/logo";
import { LanguageToggle, ThemeToggle } from "@/components/shared/preferences";
import { Button } from "@/components/ui/button";
import { Field, Spinner } from "@/components/ui/primitives";
import {
  requestPasswordResetAction,
  resendConfirmationAction,
  signInAction,
  signUpAction,
  updatePasswordAction,
} from "@/app/actions/auth";
import { authMessages } from "./messages";
type AuthMode = "login" | "signup" | "forgot" | "reset";
export function AuthScreen({
  mode,
  configured = false,
  canReset = false,
}: {
  mode: AuthMode;
  configured?: boolean;
  canReset?: boolean;
}) {
  const { t } = useApp();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [visible, setVisible] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [next, setNext] = useState("/dashboard");
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setNext(query.get("next") ?? "/dashboard");
    if (query.get("error")) setError("confirmation_failed");
  }, []);
  const titles = {
    login: t("Bem-vindo de volta.", "Welcome back."),
    signup: t("Seu próximo capítulo começa aqui.", "Your next chapter starts here."),
    forgot: t("Vamos retomar sua rota.", "Let's get you back on course."),
    reset: t("Uma nova senha. Um novo começo.", "A new password. A fresh start."),
  };
  const descriptions = {
    login: t(
      "Entre na sua conta e continue sua preparação.",
      "Sign in to your account and continue your preparation.",
    ),
    signup: t(
      "Crie sua conta pessoal e prepare seu plano de estudos.",
      "Create your personal account and prepare your study plan.",
    ),
    forgot: t(
      "Receba instruções para recuperar o acesso à sua conta.",
      "Receive instructions to recover access to your account.",
    ),
    reset: t(
      "Escolha uma senha forte para proteger sua conta.",
      "Choose a strong password to protect your account.",
    ),
  };
  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!configured) {
      setError("backend_not_configured");
      return;
    }
    if ((mode === "signup" || mode === "reset") && password !== confirmation) {
      setError("password-mismatch");
      return;
    }
    setLoading(true);
    try {
      const result =
        mode === "login"
          ? await signInAction({ email, password }, next)
          : mode === "signup"
            ? await signUpAction({ name, email, password, confirmPassword: confirmation, accepted })
            : mode === "forgot"
              ? await requestPasswordResetAction(email)
              : await updatePasswordAction({ password, confirmPassword: confirmation });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setPassword("");
      setConfirmation("");
      if (mode === "login") {
        router.replace(result.next ?? "/dashboard");
        router.refresh();
      } else setSuccess(true);
    } catch {
      setError("service_unavailable");
    } finally {
      setLoading(false);
    }
  }
  async function resend() {
    setLoading(true);
    setError("");
    try {
      const result = await resendConfirmationAction(email);
      if (result.ok) setSuccess(true);
      else setError(result.error);
    } catch {
      setError("service_unavailable");
    } finally {
      setLoading(false);
    }
  }
  const passwordField = (id: string, label: string, isConfirmation = false) => (
    <Field label={label} htmlFor={id}>
      <div className="password-wrap">
        <input
          id={id}
          className="input"
          type={visible ? "text" : "password"}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={mode === "login" ? 1 : 12}
          maxLength={128}
          required
          value={isConfirmation ? confirmation : password}
          onChange={(e) =>
            isConfirmation ? setConfirmation(e.target.value) : setPassword(e.target.value)
          }
          placeholder={
            mode === "login"
              ? t("Sua senha", "Your password")
              : t("12+ caracteres, letras e números", "12+ characters, letters and numbers")
          }
        />
        <button
          type="button"
          className="icon-button"
          aria-label={
            visible ? t("Ocultar senha", "Hide password") : t("Mostrar senha", "Show password")
          }
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </Field>
  );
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
          <div className="inline-meta text-blue">
            <ShieldCheck size={16} />
            {t("Sua conta pessoal", "Your personal account")}
          </div>
          {!configured && (
            <div className="configuration-notice" role="status">
              <h2>{t("Acesso em preparação", "Access being prepared")}</h2>
              <p>{t(authMessages.backend_not_configured)}</p>
              <Link href="/demo/dashboard">
                {t("Explorar a demonstração separada", "Explore the separate demonstration")}
              </Link>
            </div>
          )}
          {success ? (
            <div className="success-panel mt-8">
              <span className="icon-tile green">
                {mode === "reset" ? <Check size={25} /> : <Mail size={25} />}
              </span>
              <h1>
                {mode === "reset"
                  ? t("Senha atualizada.", "Password updated.")
                  : t("Confira seu e-mail.", "Check your email.")}
              </h1>
              <p>
                {mode === "reset"
                  ? t(
                      "Sua senha foi alterada. Entre novamente para continuar.",
                      "Your password was changed. Sign in again to continue.",
                    )
                  : t(
                      "Se o endereço puder receber esta solicitação, você receberá um link. Confira também o spam. Use o link recebido para continuar.",
                      "If this address is eligible for this request, you will receive a link. Check spam too. Use the link you receive to continue.",
                    )}
              </p>
              <Button asChild>
                <Link href="/login">{t("Voltar para o login", "Return to login")}</Link>
              </Button>
            </div>
          ) : (
            <>
              <h1>{titles[mode]}</h1>
              <p>{descriptions[mode]}</p>
              {mode === "reset" && configured && !canReset && (
                <p className="storage-warning">{t(authMessages.recovery_required)}</p>
              )}
              <form className="form-stack" onSubmit={submit}>
                {mode === "signup" && (
                  <Field label={t("Nome completo", "Full name")} htmlFor="full-name">
                    <input
                      className="input"
                      id="full-name"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      minLength={2}
                      maxLength={80}
                    />
                  </Field>
                )}
                {mode !== "reset" && (
                  <Field label={t("E-mail", "Email")} htmlFor="email">
                    <input
                      className="input"
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      maxLength={200}
                      placeholder="pilot@example.com"
                    />
                  </Field>
                )}
                {mode !== "forgot" &&
                  passwordField(
                    "password",
                    mode === "reset" ? t("Nova senha", "New password") : t("Senha", "Password"),
                  )}
                {(mode === "signup" || mode === "reset") &&
                  passwordField("confirm-password", t("Confirmar senha", "Confirm password"), true)}
                {mode === "login" && (
                  <div className="auth-inline">
                    <span className="muted">{t("Sessão protegida", "Protected session")}</span>
                    <Link href="/forgot-password" className="text-link">
                      {t("Esqueceu a senha?", "Forgot password?")}
                    </Link>
                  </div>
                )}
                {mode === "signup" && (
                  <label className="auth-check">
                    <input
                      type="checkbox"
                      required
                      checked={accepted}
                      onChange={(e) => setAccepted(e.target.checked)}
                    />
                    <span>
                      {t("Li e aceito os", "I have read and accept the")}{" "}
                      <Link href="/terms">{t("termos de uso", "terms of use")}</Link>{" "}
                      {t("e a", "and")}{" "}
                      <Link href="/privacy">{t("política de privacidade", "privacy policy")}</Link>.
                    </span>
                  </label>
                )}
                {error && (
                  <p className="field-error" role="alert">
                    {error === "password-mismatch"
                      ? t("As senhas precisam ser iguais.", "Passwords must match.")
                      : t(authMessages[error] ?? authMessages.service_unavailable)}
                  </p>
                )}
                <Button
                  type="submit"
                  size="lg"
                  disabled={loading || !configured || (mode === "reset" && !canReset)}
                >
                  {loading ? (
                    <Spinner />
                  ) : mode === "forgot" ? (
                    <Mail size={17} />
                  ) : mode === "reset" ? (
                    <LockKeyhole size={17} />
                  ) : null}
                  {loading
                    ? t("Aguarde…", "Please wait…")
                    : mode === "login"
                      ? t("Entrar na minha conta", "Sign in to my account")
                      : mode === "signup"
                        ? t("Criar minha conta", "Create my account")
                        : mode === "forgot"
                          ? t("Enviar link de recuperação", "Send recovery link")
                          : t("Atualizar senha", "Update password")}
                </Button>
                {mode === "login" && configured && email && (
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={loading}
                    onClick={() => void resend()}
                  >
                    {t("Reenviar confirmação de e-mail", "Resend email confirmation")}
                  </Button>
                )}
              </form>
              {mode === "login" && (
                <>
                  <div className="auth-divider">{t("CONHEÇA PRIMEIRO", "TAKE A LOOK FIRST")}</div>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/demo/dashboard">
                      <Plane size={16} />
                      {t("Explorar demonstração sem conta", "Explore demo without an account")}
                    </Link>
                  </Button>
                </>
              )}
              <p className="auth-bottom">
                {mode === "login" ? (
                  <>
                    {t("Ainda não tem uma conta?", "Don't have an account?")}{" "}
                    <Link href="/signup">{t("Comece aqui", "Start here")}</Link>
                  </>
                ) : mode === "signup" ? (
                  <>
                    {t("Já tem uma conta?", "Already have an account?")}{" "}
                    <Link href="/login">{t("Entrar", "Log in")}</Link>
                  </>
                ) : (
                  <Link href="/login">{t("Voltar para o login", "Return to login")}</Link>
                )}
              </p>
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

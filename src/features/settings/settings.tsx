"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAppRouter as useRouter } from "@/components/shared/app-link";
import { Check, Database, Headphones, Monitor, Save, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Field, PageHeading, Spinner } from "@/components/ui/primitives";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { AudioSetup } from "@/components/shared/audio-setup";
import { initials } from "@/lib/utils";
import { DeleteAccount } from "./delete-account";
import { mockDelay } from "@/services/mock-service";
import type { IcaoLevel, Locale } from "@/types";

export function Settings() {
  const {
    state,
    update,
    t,
    reset,
    hydrated,
    storageAvailable,
    mode,
    saveProfile: persistProfile,
  } = useApp();
  const [draft, setDraft] = useState(state.profile);
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (hydrated) setDraft(state.profile);
  }, [state.profile, hydrated]);
  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.name.trim()) {
      toast.error(t("Informe um nome para o perfil.", "Enter a name for your profile."));
      return;
    }
    setSaving(true);
    try {
      if (mode === "demo") await mockDelay(250);
      await persistProfile({ ...draft, name: draft.name.trim() });
      toast.success(
        mode === "demo"
          ? t("Perfil salvo neste navegador.", "Profile saved in this browser.")
          : t("Perfil salvo na sua conta.", "Profile saved to your account."),
      );
    } catch {
      toast.error(
        t(
          "Não foi possível salvar seu perfil. Tente novamente.",
          "Unable to save your profile. Try again.",
        ),
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="YOUR COCKPIT"
        title={t("Do seu jeito. No seu ritmo.", "Your way. Your pace.")}
        description={t(
          "Ajuste seu perfil, seus objetivos e seu ambiente de treinamento.",
          "Adjust your profile, goals and training environment.",
        )}
      />
      <div className="settings-grid">
        <section className="panel">
          <div className="settings-profile-heading">
            <span className="user-avatar">{initials(state.profile.name)}</span>
            <div>
              <h2>{t("Perfil do piloto", "Pilot profile")}</h2>
              <p>
                {mode === "demo"
                  ? t(
                      "Dados demonstrativos, salvos localmente.",
                      "Demo information, saved locally.",
                    )
                  : t("Perfil e objetivos da sua conta.", "Your account profile and goals.")}
              </p>
            </div>
          </div>
          <form className="form-stack" onSubmit={saveProfile}>
            <Field label={t("Nome completo", "Full name")} htmlFor="profile-name">
              <input
                className="input"
                id="profile-name"
                required
                maxLength={80}
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                autoComplete="name"
              />
            </Field>
            <Field
              label={t("E-mail", "Email")}
              htmlFor="profile-email"
              hint={t(
                mode === "demo"
                  ? "Este endereço não recebe mensagens da demonstração."
                  : "Endereço confirmado usado para acessar a conta.",
                mode === "demo"
                  ? "This address receives no messages from the demonstration."
                  : "Confirmed address used to sign in.",
              )}
            >
              <input
                className="input"
                id="profile-email"
                readOnly={mode === "account"}
                type="email"
                required
                maxLength={200}
                value={draft.email}
                onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                autoComplete="email"
              />
            </Field>
            <div className="form-grid">
              <Field
                label={t("Experiência na aviação", "Aviation experience")}
                htmlFor="profile-experience"
              >
                <select
                  className="select"
                  id="profile-experience"
                  value={draft.experience}
                  onChange={(event) => setDraft({ ...draft, experience: event.target.value })}
                >
                  <option value="student">{t("Aluno em formação", "Student pilot")}</option>
                  <option value="private">{t("Piloto privado", "Private pilot")}</option>
                  <option value="commercial">{t("Piloto comercial", "Commercial pilot")}</option>
                  <option value="airline">{t("Piloto de linha aérea", "Airline pilot")}</option>
                </select>
              </Field>
              <Field label={t("Inglês atual", "Current English")} htmlFor="profile-english">
                <select
                  id="profile-english"
                  className="select"
                  value={draft.english}
                  onChange={(event) => setDraft({ ...draft, english: event.target.value })}
                >
                  <option value="beginner">{t("Básico", "Basic")}</option>
                  <option value="intermediate">{t("Intermediário", "Intermediate")}</option>
                  <option value="advanced">{t("Avançado", "Advanced")}</option>
                </select>
              </Field>
            </div>
            <div className="form-grid">
              <Field label={t("Meu objetivo ICAO", "My ICAO goal")} htmlFor="profile-target">
                <select
                  className="select"
                  id="profile-target"
                  value={draft.target}
                  onChange={(event) =>
                    setDraft({ ...draft, target: Number(event.target.value) as IcaoLevel })
                  }
                >
                  {[4, 5, 6].map((level) => (
                    <option key={level} value={level}>
                      ICAO {level}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("Horas por semana", "Hours per week")} htmlFor="profile-hours">
                <select
                  className="select"
                  id="profile-hours"
                  value={draft.weeklyHours}
                  onChange={(event) =>
                    setDraft({ ...draft, weeklyHours: Number(event.target.value) })
                  }
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((hours) => (
                    <option key={hours} value={hours}>
                      {hours}h
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field
              label={t("Objetivo profissional", "Professional goal")}
              htmlFor="profile-objective"
            >
              <select
                className="select"
                id="profile-objective"
                value={draft.objective}
                onChange={(event) => setDraft({ ...draft, objective: event.target.value })}
              >
                <option value="international">
                  {t("Operações internacionais", "International operations")}
                </option>
                <option value="first-assessment">
                  {t("Primeira avaliação", "First assessment")}
                </option>
                <option value="renewal">{t("Revalidação", "Revalidation")}</option>
                <option value="confidence">
                  {t("Confiança na comunicação", "Communication confidence")}
                </option>
              </select>
            </Field>
            <Field
              label={t("Data prevista da avaliação", "Expected assessment date")}
              htmlFor="profile-assessment"
            >
              <input
                type="date"
                id="profile-assessment"
                className="input"
                value={draft.assessmentDate}
                onChange={(event) => setDraft({ ...draft, assessmentDate: event.target.value })}
              />
            </Field>
            <Button type="submit" disabled={saving} className="self-start">
              {saving ? <Spinner /> : <Save size={16} />}
              {saving ? t("Salvando…", "Saving…") : t("Salvar alterações", "Save changes")}
            </Button>
          </form>
        </section>
        <div className="page-stack">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("Seu ambiente", "Your environment")}</h2>
                <p>
                  {t("Preferências salvas automaticamente.", "Preferences saved automatically.")}
                </p>
              </div>
              <Monitor size={20} className="text-blue" />
            </div>
            <div className="setting-row">
              <div>
                <h3>{t("Tema escuro", "Dark theme")}</h3>
                <p>
                  {t(
                    "Um visual confortável para treinar à noite.",
                    "A comfortable look for evening practice.",
                  )}
                </p>
              </div>
              <button
                className="switch"
                role="switch"
                aria-label={t("Tema escuro", "Dark theme")}
                aria-checked={state.theme === "dark"}
                onClick={() => update({ theme: state.theme === "dark" ? "light" : "dark" })}
              >
                <span />
              </button>
            </div>
            <div className="setting-row">
              <div>
                <h3>{t("Idioma da plataforma", "Platform language")}</h3>
                <p>
                  {t(
                    "As perguntas de treino permanecem em inglês.",
                    "Training questions remain in English.",
                  )}
                </p>
              </div>
              <select
                className="select w-auto"
                aria-label={t("Selecionar idioma", "Select language")}
                value={state.locale}
                onChange={(event) => update({ locale: event.target.value as Locale })}
              >
                <option value="pt">Português</option>
                <option value="en">English</option>
              </select>
            </div>
            <div className="setting-row">
              <div>
                <h3>{t("Sugestões de atividades", "Activity suggestions")}</h3>
                <p>
                  {t(
                    "Mostrar sugestões no painel de notificações local.",
                    "Show suggestions in the local notification panel.",
                  )}
                </p>
              </div>
              <button
                role="switch"
                className="switch"
                aria-label={t("Sugestões de atividades", "Activity suggestions")}
                aria-checked={state.notifications}
                onClick={() => update({ notifications: !state.notifications })}
              >
                <span />
              </button>
            </div>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("Áudio e dispositivos", "Audio and devices")}</h2>
                <p>{t("Prepare seu próximo treinamento.", "Prepare your next practice.")}</p>
              </div>
              <Headphones size={20} className="text-blue" />
            </div>
            <p className="muted text-sm mb-5">
              {t(
                "Selecione dispositivos disponíveis, teste seu microfone e reproduza um som de teste. Tudo acontece localmente.",
                "Select available devices, test your microphone and play a test sound. Everything happens locally.",
              )}
            </p>
            <Button variant="outline" onClick={() => setAudioOpen(true)}>
              <Headphones size={16} />
              {t("Configurar meu áudio", "Configure my audio")}
            </Button>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("Privacidade por padrão", "Privacy by default")}</h2>
                <p>
                  {mode === "demo"
                    ? t("Você controla esta demonstração.", "You control this demonstration.")
                    : t("Você controla seus dados.", "You control your data.")}
                </p>
              </div>
              <ShieldCheck size={20} className="text-blue" />
            </div>
            <div className="privacy-facts">
              <p>
                <Check size={16} />
                {t(
                  "Senhas nunca são salvas neste navegador.",
                  "Passwords are never saved in this browser.",
                )}
              </p>
              <p>
                <Check size={16} />
                {t("Áudio e vídeo não são enviados.", "Audio and video are not uploaded.")}
              </p>
              <p>
                <Database size={16} />
                {mode === "account"
                  ? t(
                      "Dados pessoais persistidos na sua conta.",
                      "Personal data persisted in your account.",
                    )
                  : storageAvailable
                    ? t("Armazenamento local disponível.", "Local storage available.")
                    : t(
                        "Armazenamento indisponível nesta sessão.",
                        "Storage unavailable in this session.",
                      )}
              </p>
            </div>
          </section>
          {mode === "account" ? (
            <DeleteAccount />
          ) : (
            <section className="panel danger-zone">
              <h2>{t("Recomeçar a demonstração", "Restart the demonstration")}</h2>
              <p>
                {t(
                  "Restaure o perfil de exemplo e remova seus favoritos, atividades adicionadas e sessões locais. Idioma e tema serão preservados.",
                  "Restore the sample profile and remove saved questions, added activities and local sessions. Language and theme will be preserved.",
                )}
              </p>
              <Button variant="outline" onClick={() => setResetOpen(true)}>
                <Trash2 size={15} />
                {t("Restaurar dados de exemplo", "Restore sample data")}
              </Button>
            </section>
          )}
        </div>
      </div>
      <Dialog open={audioOpen} onOpenChange={setAudioOpen}>
        {audioOpen && (
          <DialogContent
            title={t("Seu ambiente de áudio", "Your audio environment")}
            description={t(
              "Teste opcional. Nada é gravado ou enviado.",
              "Optional test. Nothing is recorded or uploaded.",
            )}
          >
            <AudioSetup />
          </DialogContent>
        )}
      </Dialog>
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent
          title={t("Restaurar os dados de exemplo?", "Restore sample data?")}
          description={t(
            "As alterações feitas neste navegador serão removidas e o perfil Alex Morgan será restaurado. O histórico fictício inicial continuará disponível.",
            "Changes made in this browser will be removed and the Alex Morgan profile restored. The initial fictional history will remain available.",
          )}
        >
          <div className="dialog-actions">
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              {t("Manter meus dados", "Keep my data")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                reset();
                setResetOpen(false);
                toast.success(t("Demonstração restaurada.", "Demonstration restored."));
                router.push("/dashboard");
              }}
            >
              {t("Restaurar demonstração", "Restore demonstration")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

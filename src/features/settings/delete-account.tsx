"use client";
import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Field, Spinner } from "@/components/ui/primitives";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { deleteAccountAction } from "@/app/actions/auth";
import { authMessages } from "@/features/auth/messages";

export function DeleteAccount() {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function remove(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await deleteAccountAction({ password, confirmation });
      if (result.ok) window.location.assign(result.next ?? "/login");
      else setError(t(authMessages[result.error] ?? authMessages.deletion_failed));
    } catch {
      setError(t(authMessages.deletion_failed));
    } finally {
      setBusy(false);
      setPassword("");
    }
  }
  return (
    <section className="panel danger-zone">
      <h2>{t("Excluir conta e dados pessoais", "Delete account and personal data")}</h2>
      <p>
        {t(
          "Esta ação remove seu perfil, suas respostas, sessões, planos, preferências e arquivos pessoais. Você precisará confirmar sua senha.",
          "This action removes your profile, responses, sessions, plans, preferences and personal files. You will need to confirm your password.",
        )}
      </p>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Trash2 size={15} />
        {t("Excluir minha conta", "Delete my account")}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(v) => {
          if (!busy) {
            setOpen(v);
            setPassword("");
          }
        }}
      >
        <DialogContent
          title={t("Excluir sua conta definitivamente?", "Permanently delete your account?")}
          description={t(
            "Essa ação não pode ser desfeita. Os arquivos privados serão removidos antes de apagar a conta.",
            "This action cannot be undone. Private files will be removed before the account is deleted.",
          )}
        >
          <form className="form-stack" onSubmit={remove}>
            <Field label={t("Senha atual", "Current password")} htmlFor="delete-password">
              <input
                id="delete-password"
                className="input"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            <Field
              label={t("Digite EXCLUIR para confirmar", "Type EXCLUIR to confirm")}
              htmlFor="delete-confirm"
            >
              <input
                id="delete-confirm"
                className="input"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                required
                pattern="EXCLUIR"
                autoComplete="off"
              />
            </Field>
            {error && (
              <p role="alert" className="field-error">
                {error}
              </p>
            )}
            <div className="dialog-actions">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => setOpen(false)}
              >
                {t("Cancelar", "Cancel")}
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={busy || confirmation !== "EXCLUIR"}
              >
                {busy && <Spinner />}
                {t("Excluir conta e dados", "Delete account and data")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}

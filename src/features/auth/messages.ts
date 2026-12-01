import type { Localized } from "@/types";
export const authMessages: Record<string, Localized> = {
  backend_not_configured: {
    pt: "O acesso real está aguardando a configuração do Supabase. Nenhuma conta foi criada e nenhum e-mail foi enviado.",
    en: "Real access is awaiting Supabase configuration. No account was created and no email was sent.",
  },
  invalid_fields: {
    pt: "Confira os campos. Use uma senha de 12 ou mais caracteres, com letras e números.",
    en: "Check the fields. Use a password of at least 12 characters with letters and numbers.",
  },
  authentication_failed: {
    pt: "Não foi possível autenticar. Confira seus dados e tente novamente.",
    en: "Unable to authenticate. Check your details and try again.",
  },
  email_not_confirmed: {
    pt: "Confirme seu e-mail antes de entrar. Você pode solicitar um novo link abaixo.",
    en: "Confirm your email before signing in. You can request a new link below.",
  },
  rate_limited: {
    pt: "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente.",
    en: "Too many attempts. Wait a few minutes before trying again.",
  },
  weak_password: {
    pt: "Escolha uma senha mais forte, com pelo menos 12 caracteres, letras e números.",
    en: "Choose a stronger password with at least 12 characters, letters and numbers.",
  },
  workspace_unavailable: {
    pt: "Seus dados ainda não estão disponíveis. Tente novamente ou entre em contato com o responsável pela plataforma.",
    en: "Your data is not available yet. Try again or contact the platform administrator.",
  },
  recovery_required: {
    pt: "Abra um link de recuperação válido enviado ao seu e-mail para redefinir a senha.",
    en: "Open a valid recovery link sent to your email to reset your password.",
  },
  service_unavailable: {
    pt: "O serviço está indisponível no momento. Nenhuma operação foi confirmada. Tente novamente.",
    en: "The service is currently unavailable. No operation was confirmed. Try again.",
  },
  confirmation_failed: {
    pt: "O link é inválido, expirou ou já foi utilizado. Solicite um novo link.",
    en: "The link is invalid, expired or already used. Request a new link.",
  },
  deletion_not_configured: {
    pt: "A exclusão segura ainda não está habilitada neste ambiente. Entre em contato com o responsável pela plataforma.",
    en: "Secure deletion is not enabled in this environment yet. Contact the platform administrator.",
  },
  deletion_failed: {
    pt: "Não foi possível concluir a exclusão. Sua conta não foi confirmada como excluída. Tente novamente.",
    en: "Deletion could not be completed. Your account has not been confirmed deleted. Try again.",
  },
};

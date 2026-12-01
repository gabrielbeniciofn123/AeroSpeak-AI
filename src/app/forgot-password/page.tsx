import { isBackendConfigured } from "@/config/environment";
import { AuthScreen } from "@/features/auth/auth-screen";
export const metadata = { title: "Recuperar senha", robots: { index: false } };
export default function ForgotPage() {
  return <AuthScreen configured={isBackendConfigured()} mode="forgot" />;
}

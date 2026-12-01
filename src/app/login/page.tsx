import { isBackendConfigured } from "@/config/environment";
import { AuthScreen } from "@/features/auth/auth-screen";
export const metadata = { title: "Entrar", robots: { index: false } };
export default function LoginPage() {
  return <AuthScreen configured={isBackendConfigured()} mode="login" />;
}

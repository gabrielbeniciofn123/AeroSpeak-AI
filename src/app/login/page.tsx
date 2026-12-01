import { AuthScreen } from "@/features/auth/auth-screen";
export const metadata = { title: "Entrar", robots: { index: false } };
export default function LoginPage() {
  return <AuthScreen mode="login" />;
}

import { AuthScreen } from "@/features/auth/auth-screen";
export const metadata = { title: "Criar perfil", robots: { index: false } };
export default function SignupPage() {
  return <AuthScreen mode="signup" />;
}

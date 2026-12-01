import { AuthScreen } from "@/features/auth/auth-screen";
export const metadata = { title: "Redefinir senha", robots: { index: false } };
export default function ResetPage() {
  return <AuthScreen mode="reset" />;
}

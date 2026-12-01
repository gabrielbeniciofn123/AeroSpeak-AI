"use client";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps } from "react";
export function routeForMode(href: string, demo: boolean) {
  return demo && (href.startsWith("/dashboard") || href.startsWith("/onboarding"))
    ? `/demo${href}`
    : href;
}
export default function AppLink(props: ComponentProps<typeof NextLink>) {
  const path = usePathname();
  const href =
    typeof props.href === "string"
      ? routeForMode(props.href, path.startsWith("/demo"))
      : props.href;
  return <NextLink {...props} href={href} />;
}
export function useAppRouter() {
  const router = useRouter();
  const path = usePathname();
  return {
    ...router,
    push: (href: string) => router.push(routeForMode(href, path.startsWith("/demo"))),
    replace: (href: string) => router.replace(routeForMode(href, path.startsWith("/demo"))),
  };
}

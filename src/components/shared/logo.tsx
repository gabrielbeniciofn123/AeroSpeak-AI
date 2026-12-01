import Link from "@/components/shared/app-link";
import { cn } from "@/lib/utils";

export function Logo({
  light = false,
  compact = false,
  href = "/",
}: {
  light?: boolean;
  compact?: boolean;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("brand", light && "brand-light")}
      aria-label="AeroSpeak AI — Home"
    >
      <svg className="brand-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect width="40" height="40" rx="11" fill="#2563EB" />
        <path d="M9 27L28 10L23 29L18 23L9 27Z" fill="white" />
        <path d="M18 23L28 10L15 20L18 23Z" fill="#93C5FD" />
      </svg>
      {!compact && (
        <span>
          AeroSpeak<span className="brand-ai">AI</span>
        </span>
      )}
    </Link>
  );
}

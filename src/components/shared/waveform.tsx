import { cn } from "@/lib/utils";

export function Waveform({ active = false, small = false }: { active?: boolean; small?: boolean }) {
  return (
    <div
      className={cn("waveform", active && "waveform-active", small && "waveform-small")}
      aria-hidden="true"
    >
      {Array.from({ length: small ? 16 : 36 }, (_, index) => (
        <span
          key={index}
          style={{
            height: `${18 + ((index * 17 + 13) % 70)}%`,
            animationDelay: `${(index % 7) * -0.14}s`,
          }}
        />
      ))}
    </div>
  );
}

import { Skeleton } from "@/components/ui/primitives";
export default function Loading() {
  return (
    <div className="page-stack" role="status" aria-label="Carregando / Loading">
      <Skeleton className="h-16 w-2/3" />
      <Skeleton className="h-52" />
      <div className="stats-grid">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-80" />
    </div>
  );
}

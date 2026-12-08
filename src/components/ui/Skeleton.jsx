export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-xl bg-border/60 ${className}`} />;
}

export function CardGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]"
        >
          <Skeleton className="h-36 w-full rounded-none" />
          <div className="p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-10" />
            </div>
            <Skeleton className="h-3 w-4/5" />
            <div className="flex gap-3 pt-1">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, idx) => (
        <Skeleton key={idx} className="h-24 w-full rounded-2xl" />
      ))}
    </div>
  );
}
